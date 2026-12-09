import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-relay-key",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface RelayRequest {
  action?: "poll" | "ack";
  limit?: number;
  id?: string;
  success?: boolean;
  error?: string;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function notifyTelegramStatus(text: string): Promise<void> {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  const chatId = Deno.env.get("TELEGRAM_CHAT_ID")?.trim();
  if (!token || !chatId) return;

  await fetch(`https://api.telegram.org/bot${encodeURIComponent(token)}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
    }),
  }).catch(() => null);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ ok: false, error: "Supabase environment missing." }, 500);
    }

    const providedKey = (req.headers.get("x-relay-key") || "").trim();
    if (!providedKey) {
      return jsonResponse({ ok: false, error: "Unauthorized: x-relay-key header required." }, 401);
    }

    const customSecret = Deno.env.get("SMS_RELAY_SECRET")?.trim();
    const botToken = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
    const expectedFromBot = botToken ? await sha256Hex(`a2-sms-relay:${botToken}`) : "";

    const authorized =
      (customSecret && constantTimeEqual(providedKey, customSecret)) ||
      (expectedFromBot && constantTimeEqual(providedKey, expectedFromBot));

    if (!authorized) {
      return jsonResponse({ ok: false, error: "Unauthorized: invalid relay credentials." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const body = (await req.json().catch(() => ({}))) as RelayRequest;
    const action = body.action || "poll";

    if (action === "poll") {
      const limit = Math.min(Math.max(Number(body.limit || 5), 1), 10);
      const { data, error } = await adminClient
        .from("sms_outbox")
        .select("id, order_number, phone, message, attempts, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: true })
        .limit(limit);

      if (error) {
        return jsonResponse({ ok: false, error: error.message }, 500);
      }

      return jsonResponse({ ok: true, items: data || [] });
    }

    if (action === "ack") {
      const id = (body.id || "").trim();
      if (!id) {
        return jsonResponse({ ok: false, error: "Missing sms_outbox id." }, 400);
      }

      const { data: row, error: fetchErr } = await adminClient
        .from("sms_outbox")
        .select("id, order_number, phone, attempts, status")
        .eq("id", id)
        .maybeSingle();

      if (fetchErr || !row) {
        return jsonResponse({ ok: false, error: "SMS queue item not found." }, 404);
      }

      if (body.success) {
        await adminClient
          .from("sms_outbox")
          .update({
            status: "sent",
            sent_at: new Date().toISOString(),
            error_message: null,
          })
          .eq("id", id);

        await notifyTelegramStatus(
          `✅ SIM SMS sent to ${row.phone} (Order ${row.order_number})`,
        );
        return jsonResponse({ ok: true, status: "sent" });
      }

      const nextAttempts = Number(row.attempts || 0) + 1;
      const nextStatus = nextAttempts >= 3 ? "failed" : "pending";
      const errText = (body.error || "Unknown device SMS error").slice(0, 300);

      await adminClient
        .from("sms_outbox")
        .update({
          attempts: nextAttempts,
          status: nextStatus,
          error_message: errText,
        })
        .eq("id", id);

      if (nextStatus === "failed") {
        await notifyTelegramStatus(
          `❌ SIM SMS failed for ${row.phone} (Order ${row.order_number}) after 3 attempts: ${errText}`,
        );
      }

      return jsonResponse({ ok: true, status: nextStatus, attempts: nextAttempts });
    }

    return jsonResponse({ ok: false, error: "Unsupported relay action." }, 400);
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      500,
    );
  }
});
