import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface OrderItemPayload {
  name: string;
  price: number;
  quantity: number;
  subtotal?: number;
}

interface OrderEmailPayload {
  orderNumber: string;
  orderDate?: string;
  status?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  fullAddress?: string;
  paymentMethod?: string;
  paymentRef?: string;
  subtotal?: number;
  shipping?: number;
  total?: number;
  items?: OrderItemPayload[];
  recipientEmails?: string[];
  isTest?: boolean;
}

function escapeHtml(text: string): string {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatRupees(value: number): string {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as OrderEmailPayload;
    if (!body?.orderNumber) {
      return new Response(
        JSON.stringify({ delivered: false, reason: "Missing orderNumber" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    const adminEmails = new Set<string>(
      (body.recipientEmails || [])
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes("@")),
    );

    let verifiedOrder: OrderEmailPayload = { ...body };

    if (supabaseUrl && serviceRoleKey) {
      const adminClient = createClient(supabaseUrl, serviceRoleKey);

      const { data: adminProfiles } = await adminClient
        .from("profiles")
        .select("email")
        .eq("role", "admin");

      if (adminProfiles) {
        for (const p of adminProfiles) {
          if (p.email && String(p.email).includes("@")) {
            adminEmails.add(String(p.email).trim().toLowerCase());
          }
        }
      }

      if (!body.isTest) {
        const { data: dbOrder } = await adminClient
          .from("orders")
          .select(
            "order_number, first_name, last_name, email, phone, address, city, state, pincode, payment_method, total_amount, status, created_at, order_items(product_name, unit_price, quantity, subtotal)",
          )
          .eq("order_number", body.orderNumber)
          .maybeSingle();

        if (dbOrder) {
          const itemsList = Array.isArray(dbOrder.order_items)
            ? dbOrder.order_items.map((it: Record<string, unknown>) => ({
                name: String(it.product_name || "Electronic Component"),
                price: Number(it.unit_price || 0),
                quantity: Number(it.quantity || 1),
                subtotal: Number(it.subtotal || 0),
              }))
            : body.items || [];

          const computedSubtotal = itemsList.reduce(
            (sum: number, it: OrderItemPayload) => sum + Number(it.subtotal ?? it.price * it.quantity),
            0,
          );
          const total = Number(dbOrder.total_amount || body.total || 0);

          verifiedOrder = {
            ...body,
            orderNumber: dbOrder.order_number,
            status: dbOrder.status,
            customerName: `${dbOrder.first_name || ""} ${dbOrder.last_name || ""}`.trim(),
            customerEmail: dbOrder.email,
            customerPhone: dbOrder.phone,
            fullAddress: `${dbOrder.address}, ${dbOrder.city}, ${dbOrder.state} - ${dbOrder.pincode}`,
            paymentMethod: dbOrder.payment_method,
            items: itemsList,
            subtotal: computedSubtotal || total,
            shipping: Math.max(0, total - (computedSubtotal || total)),
            total,
          };
        }
      }
    }

    const recipients = Array.from(adminEmails);
    if (recipients.length === 0) {
      return new Response(
        JSON.stringify({ delivered: false, reason: "No admin recipient emails configured" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const items = verifiedOrder.items || [];
    const itemsHtml = items
      .map(
        (it) => `
          <tr>
            <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${escapeHtml(it.name)}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${it.quantity}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;">${formatRupees(it.price)}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${formatRupees(it.subtotal ?? it.price * it.quantity)}</td>
          </tr>
        `,
      )
      .join("");

    const subject = `${verifiedOrder.isTest ? "[TEST] " : ""}New Order ${verifiedOrder.orderNumber} — ${formatRupees(Number(verifiedOrder.total || 0))}`;
    const html = `
      <div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
          <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#fbbf24;font-weight:700;">
            A2 Microtech Electronics · ${verifiedOrder.isTest ? "TEST ALERT" : "NEW CUSTOMER ORDER"}
          </p>
          <h1 style="margin:6px 0 0;font-size:20px;">Order ${escapeHtml(verifiedOrder.orderNumber)} — ${formatRupees(Number(verifiedOrder.total || 0))}</h1>
        </div>
        <div style="padding:20px 24px;font-size:13px;color:#334155;line-height:1.5;">
          <p style="margin:0 0 12px;">
            <strong>Customer:</strong> ${escapeHtml(verifiedOrder.customerName || "Customer")}<br/>
            <strong>Phone:</strong> ${escapeHtml(verifiedOrder.customerPhone || "-")}<br/>
            <strong>Email:</strong> ${escapeHtml(verifiedOrder.customerEmail || "-")}<br/>
            <strong>Delivery Address:</strong> ${escapeHtml(verifiedOrder.fullAddress || "-")}<br/>
            <strong>Payment:</strong> ${escapeHtml(verifiedOrder.paymentMethod || "-")} ${verifiedOrder.paymentRef ? `(${escapeHtml(verifiedOrder.paymentRef)})` : ""}
          </p>

          <table style="width:100%;border-collapse:collapse;margin-top:14px;font-size:12px;">
            <thead>
              <tr style="background:#f8fafc;color:#475569;text-transform:uppercase;font-size:11px;">
                <th style="padding:8px 10px;text-align:left;border-bottom:2px solid #cbd5e1;">Product</th>
                <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #cbd5e1;">Qty</th>
                <th style="padding:8px 10px;text-align:right;border-bottom:2px solid #cbd5e1;">Unit</th>
                <th style="padding:8px 10px;text-align:right;border-bottom:2px solid #cbd5e1;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>

          <div style="margin-top:14px;text-align:right;font-size:13px;">
            <p style="margin:2px 0;">Shipping: <strong>${Number(verifiedOrder.shipping || 0) === 0 ? "FREE" : formatRupees(Number(verifiedOrder.shipping || 0))}</strong></p>
            <p style="margin:4px 0 0;font-size:16px;color:#047857;">Grand Total: <strong>${formatRupees(Number(verifiedOrder.total || 0))}</strong></p>
          </div>

          <div style="margin-top:20px;">
            <a href="https://a2microtech.in/admin" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:700;padding:10px 18px;border-radius:10px;font-size:12px;">
              Open Admin Control Center
            </a>
          </div>
        </div>
      </div>
    `;

    // 1. Custom HTTP Webhook / Google Apps Script URL (free unlimited Gmail dispatch)
    const webhookUrl = Deno.env.get("ORDER_WEBHOOK_URL")?.trim();
    if (webhookUrl) {
      const hookRes = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipients.join(","),
          recipients,
          subject,
          html,
          order: verifiedOrder,
        }),
      });
      if (hookRes.url.includes("accounts.google.com")) {
        return new Response(
          JSON.stringify({
            delivered: false,
            via: "webhook",
            reason: "Google Apps Script returned a login screen. Redeploy the Web App with 'Who has access: Anyone' and update ORDER_WEBHOOK_URL.",
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      if (hookRes.ok) {
        return new Response(
          JSON.stringify({ delivered: true, via: "webhook", recipientsCount: recipients.length }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const hookErr = await hookRes.text();
      return new Response(
        JSON.stringify({
          delivered: false,
          via: "webhook",
          reason: `Webhook failed (${hookRes.status}): ${hookErr.slice(0, 160)}`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 2. Brevo Transactional Email API (300/day free, sends to any recipient)
    const brevoApiKey = Deno.env.get("BREVO_API_KEY")?.trim();
    if (brevoApiKey) {
      const senderEmail = Deno.env.get("SENDER_EMAIL")?.trim() || recipients[0];
      const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoApiKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: { name: "A2 Microtech Orders", email: senderEmail },
          to: recipients.map((email) => ({ email })),
          subject,
          htmlContent: html,
        }),
      });
      if (brevoRes.ok) {
        return new Response(
          JSON.stringify({ delivered: true, via: "brevo", recipientsCount: recipients.length }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }
      const brevoErr = await brevoRes.text();
      return new Response(
        JSON.stringify({ delivered: false, via: "brevo", reason: brevoErr }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 3. Resend API (per official Supabase Edge Function pattern)
    const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
    const fromEmail = Deno.env.get("RESEND_FROM_EMAIL")?.trim() || "A2 Microtech Orders <onboarding@resend.dev>";

    if (resendApiKey) {
      const sendViaResend = async (toList: string[]) =>
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: toList,
            subject,
            html,
          }),
        });

      const primaryRes = await sendViaResend(recipients);
      if (primaryRes.ok) {
        return new Response(
          JSON.stringify({ delivered: true, via: "resend", recipientsCount: recipients.length }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } },
        );
      }

      // If unverified Resend sandbox blocks multiple recipients, retry sending per-recipient so owner still receives it
      const errText = await primaryRes.text();
      if (recipients.length > 1) {
        const individualResults = await Promise.all(recipients.map((email) => sendViaResend([email])));
        const deliveredCount = individualResults.filter((r) => r.ok).length;
        if (deliveredCount > 0) {
          return new Response(
            JSON.stringify({ delivered: true, via: "resend", recipientsCount: deliveredCount }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } },
          );
        }
      }

      return new Response(
        JSON.stringify({ delivered: false, via: "resend", reason: errText }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        delivered: false,
        reason: "No email provider secret set on Supabase (add BREVO_API_KEY, RESEND_API_KEY, or ORDER_WEBHOOK_URL in Edge Function Secrets).",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ delivered: false, reason: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
