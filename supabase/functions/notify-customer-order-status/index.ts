import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface NotifyRequestBody {
  orderId?: string;
  orderNumber?: string;
  status?: string;
}

interface OrderItemRow {
  product_name: string | null;
  unit_price: number | string | null;
  quantity: number | string | null;
  subtotal: number | string | null;
}

interface VerifiedOrderRow {
  id: string;
  order_number: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  payment_method: string | null;
  total_amount: number | string | null;
  status: string | null;
  order_items?: OrderItemRow[] | null;
}

interface ChannelOutcome {
  sent: boolean;
  via: string;
  recipient?: string;
  reason?: string;
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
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

function normalizePhoneNumber(rawPhone: string): { e164: string; national10: string } | null {
  const cleaned = rawPhone.replace(/[^\d+]/g, "");
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length < 10) return null;

  if (digits.length === 10) {
    return { e164: `+91${digits}`, national10: digits };
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    const ten = digits.slice(1);
    return { e164: `+91${ten}`, national10: ten };
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return { e164: `+${digits}`, national10: digits.slice(2) };
  }

  return {
    e164: cleaned.startsWith("+") ? `+${digits}` : `+${digits}`,
    national10: digits.slice(-10),
  };
}

function getStatusCopy(status: string, orderNumber: string, total: number, firstName: string) {
  const trackUrl = `https://a2microtech.in/order/${encodeURIComponent(orderNumber)}`;
  const amountLabel = formatRupees(total);
  const nameLabel = firstName || "Customer";
  const normalized = status.toLowerCase();

  if (normalized.includes("confirm")) {
    return {
      subject: `Order Confirmed: ${orderNumber} — A2 Microtech Electronics`,
      badge: "ORDER CONFIRMED",
      headline: "Your Order Is Confirmed!",
      intro: `Hi ${nameLabel}, great news! Your order <strong>${escapeHtml(orderNumber)}</strong> has been confirmed by our Pune engineering lab team and is now being packed for dispatch.`,
      smsText: `A2 Microtech: Hi ${nameLabel}, your order ${orderNumber} (${amountLabel}) is CONFIRMED! Track: ${trackUrl}`,
      accent: "#047857",
    };
  }
  if (normalized === "paid") {
    return {
      subject: `Payment Confirmed for Order ${orderNumber} — A2 Microtech Electronics`,
      badge: "PAYMENT CONFIRMED",
      headline: "Payment Verified & Confirmed!",
      intro: `Hi ${nameLabel}, we have confirmed your payment of <strong>${amountLabel}</strong> for order <strong>${escapeHtml(orderNumber)}</strong>.`,
      smsText: `A2 Microtech: Hi ${nameLabel}, payment of ${amountLabel} confirmed for order ${orderNumber}. Track: ${trackUrl}`,
      accent: "#047857",
    };
  }
  if (normalized.includes("out for delivery")) {
    return {
      subject: `Out for Delivery: Order ${orderNumber} — A2 Microtech Electronics`,
      badge: "OUT FOR DELIVERY",
      headline: "Your Order Is Out for Delivery!",
      intro: `Hi ${nameLabel}, your order <strong>${escapeHtml(orderNumber)}</strong> is out for delivery today. Please keep your phone available for the courier.`,
      smsText: `A2 Microtech: Hi ${nameLabel}, your order ${orderNumber} is OUT FOR DELIVERY today! Track: ${trackUrl}`,
      accent: "#1d4ed8",
    };
  }
  if (normalized === "delivered") {
    return {
      subject: `Delivered: Order ${orderNumber} — A2 Microtech Electronics`,
      badge: "ORDER DELIVERED",
      headline: "Order Delivered Successfully!",
      intro: `Hi ${nameLabel}, your order <strong>${escapeHtml(orderNumber)}</strong> has been delivered. Thank you for choosing A2 Microtech Electronics!`,
      smsText: `A2 Microtech: Hi ${nameLabel}, order ${orderNumber} (${amountLabel}) has been DELIVERED. Thank you for shopping with us!`,
      accent: "#047857",
    };
  }

  return {
    subject: `Order Status Updated (${status}): ${orderNumber} — A2 Microtech`,
    badge: status.toUpperCase(),
    headline: `Order Update: ${status}`,
    intro: `Hi ${nameLabel}, your order <strong>${escapeHtml(orderNumber)}</strong> status has been updated to <strong>${escapeHtml(status)}</strong>.`,
    smsText: `A2 Microtech: Hi ${nameLabel}, order ${orderNumber} (${amountLabel}) status updated to ${status}. Track: ${trackUrl}`,
    accent: "#0f172a",
  };
}

function buildCustomerEmailHtml(
  order: VerifiedOrderRow,
  status: string,
  copy: ReturnType<typeof getStatusCopy>,
): string {
  const items = Array.isArray(order.order_items) ? order.order_items : [];
  const total = Number(order.total_amount || 0);
  const fullAddress = [order.address, order.city, order.state, order.pincode]
    .filter(Boolean)
    .join(", ");
  const trackUrl = `https://a2microtech.in/order/${encodeURIComponent(order.order_number)}`;

  const itemsHtml = items
    .map((it) => {
      const qty = Number(it.quantity || 1);
      const unit = Number(it.unit_price || 0);
      const sub = Number(it.subtotal ?? unit * qty);
      return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#0f172a;">${escapeHtml(it.product_name || "Electronic Component")}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:center;">${qty}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">${formatRupees(sub)}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
      <div style="background:${copy.accent};color:#ffffff;padding:22px 24px;">
        <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#bbf7d0;font-weight:700;">
          A2 Microtech Electronics · ${escapeHtml(copy.badge)}
        </p>
        <h1 style="margin:6px 0 0;font-size:20px;">${escapeHtml(copy.headline)}</h1>
      </div>
      <div style="padding:22px 24px;font-size:14px;color:#334155;line-height:1.6;">
        <p style="margin:0 0 14px;">${copy.intro}</p>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;font-size:13px;margin-bottom:16px;">
          <div><strong>Order ID:</strong> ${escapeHtml(order.order_number)}</div>
          <div><strong>Current Status:</strong> ${escapeHtml(status)}</div>
          <div><strong>Payment Method:</strong> ${escapeHtml(order.payment_method || "-")}</div>
          <div><strong>Total Amount:</strong> ${formatRupees(total)}</div>
          ${fullAddress ? `<div><strong>Delivery Address:</strong> ${escapeHtml(fullAddress)}</div>` : ""}
        </div>

        ${
          items.length > 0
            ? `
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:16px;">
            <thead>
              <tr style="background:#f8fafc;color:#475569;text-transform:uppercase;font-size:11px;">
                <th style="padding:8px 10px;text-align:left;border-bottom:2px solid #cbd5e1;">Product</th>
                <th style="padding:8px 10px;text-align:center;border-bottom:2px solid #cbd5e1;">Qty</th>
                <th style="padding:8px 10px;text-align:right;border-bottom:2px solid #cbd5e1;">Subtotal</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
        `
            : ""
        }

        <div style="margin-top:18px;">
          <a href="${trackUrl}" style="display:inline-block;background:#047857;color:#ffffff;text-decoration:none;font-weight:700;padding:11px 20px;border-radius:10px;font-size:13px;">
            Track Your Order Live
          </a>
        </div>
        <p style="margin:18px 0 0;font-size:12px;color:#64748b;">
          Need help? Call or WhatsApp us at +91 91757 02325 · support@a2microtech.in
        </p>
      </div>
    </div>
  `;
}

async function sendCustomerEmail(
  recipientEmail: string,
  senderEmail: string,
  subject: string,
  html: string,
  order: VerifiedOrderRow,
  status: string,
): Promise<ChannelOutcome> {
  if (!recipientEmail || !recipientEmail.includes("@")) {
    return { sent: false, via: "none", reason: "Customer email address missing or invalid." };
  }

  const webhookUrl = Deno.env.get("ORDER_WEBHOOK_URL")?.trim();
  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: recipientEmail,
        recipients: [recipientEmail],
        subject,
        html,
        orderNumber: order.order_number,
        status,
      }),
    });
    if (res.ok && !res.url.includes("accounts.google.com")) {
      return { sent: true, via: "webhook", recipient: recipientEmail };
    }
    const errText = await res.text();
    return { sent: false, via: "webhook", recipient: recipientEmail, reason: errText.slice(0, 140) };
  }

  const brevoApiKey = Deno.env.get("BREVO_API_KEY")?.trim();
  if (brevoApiKey) {
    const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "A2 Microtech Electronics", email: senderEmail },
        to: [{ email: recipientEmail, name: `${order.first_name || ""} ${order.last_name || ""}`.trim() || undefined }],
        subject,
        htmlContent: html,
      }),
    });
    if (brevoRes.ok) {
      return { sent: true, via: "brevo", recipient: recipientEmail };
    }
    const brevoErr = await brevoRes.text();
    return { sent: false, via: "brevo", recipient: recipientEmail, reason: brevoErr.slice(0, 160) };
  }

  const resendApiKey = Deno.env.get("RESEND_API_KEY")?.trim();
  const fromEmail =
    Deno.env.get("RESEND_FROM_EMAIL")?.trim() ||
    "A2 Microtech Electronics <onboarding@resend.dev>";
  if (resendApiKey) {
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        subject,
        html,
      }),
    });
    if (resendRes.ok) {
      return { sent: true, via: "resend", recipient: recipientEmail };
    }
    const resendErr = await resendRes.text();
    return { sent: false, via: "resend", recipient: recipientEmail, reason: resendErr.slice(0, 160) };
  }

  return {
    sent: false,
    via: "none",
    recipient: recipientEmail,
    reason: "No email provider secret configured on Supabase.",
  };
}

async function sendCustomerSms(
  rawPhone: string,
  smsText: string,
  order: VerifiedOrderRow,
  status: string,
  adminClient?: ReturnType<typeof createClient>,
): Promise<ChannelOutcome> {
  const phone = normalizePhoneNumber(rawPhone);
  if (!phone) {
    return { sent: false, via: "none", reason: "Customer phone number missing or invalid." };
  }

  // 1. Custom SMS Webhook (works with Android SMS Gateway / MSG91 / Make / Zapier)
  const smsWebhookUrl = Deno.env.get("SMS_WEBHOOK_URL")?.trim();
  if (smsWebhookUrl) {
    const hookRes = await fetch(smsWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: phone.e164,
        nationalPhone: phone.national10,
        message: smsText,
        orderNumber: order.order_number,
        status,
        customerName: `${order.first_name || ""} ${order.last_name || ""}`.trim(),
      }),
    });
    if (hookRes.ok) {
      return { sent: true, via: "sms-webhook", recipient: phone.e164 };
    }
    const errText = await hookRes.text();
    return { sent: false, via: "sms-webhook", recipient: phone.e164, reason: errText.slice(0, 160) };
  }

  // 2. Fast2SMS (popular Indian SMS gateway)
  const fast2SmsKey = Deno.env.get("FAST2SMS_API_KEY")?.trim();
  if (fast2SmsKey) {
    const fastRes = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: fast2SmsKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "q",
        message: smsText,
        language: "english",
        flash: 0,
        numbers: phone.national10,
      }),
    });
    const fastBody = await fastRes.text();
    if (fastRes.ok && fastBody.includes('"return":true')) {
      return { sent: true, via: "fast2sms", recipient: phone.e164 };
    }
    return { sent: false, via: "fast2sms", recipient: phone.e164, reason: fastBody.slice(0, 160) };
  }

  // 3. Twilio Programmable SMS
  const twilioSid = Deno.env.get("TWILIO_ACCOUNT_SID")?.trim();
  const twilioToken = Deno.env.get("TWILIO_AUTH_TOKEN")?.trim();
  const twilioFrom = Deno.env.get("TWILIO_FROM_NUMBER")?.trim();
  if (twilioSid && twilioToken && twilioFrom) {
    const params = new URLSearchParams({
      To: phone.e164,
      From: twilioFrom,
      Body: smsText,
    });
    const basicAuth = btoa(`${twilioSid}:${twilioToken}`);
    const twilioRes = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      },
    );
    if (twilioRes.ok) {
      return { sent: true, via: "twilio", recipient: phone.e164 };
    }
    const twilioErr = await twilioRes.text();
    return { sent: false, via: "twilio", recipient: phone.e164, reason: twilioErr.slice(0, 160) };
  }

  // 4. Telegram Bot SMS Relay / Dispatch (+ Postgres sms_outbox for reliable Termux SIM pickup)
  const telegramToken = Deno.env.get("TELEGRAM_BOT_TOKEN")?.trim();
  const telegramChatId = Deno.env.get("TELEGRAM_CHAT_ID")?.trim();
  if (telegramToken && telegramChatId) {
    if (adminClient) {
      await adminClient.from("sms_outbox").insert({
        order_number: order.order_number,
        phone: phone.e164,
        message: smsText,
        status: "pending",
      });
    }

    const telegramPayloadText = [
      "📦 A2 MICROTECH SMS DISPATCH",
      `Order: ${order.order_number} (${status})`,
      `Customer: ${`${order.first_name || ""} ${order.last_name || ""}`.trim() || "Customer"}`,
      `TO: ${phone.e164}`,
      `MSG: ${smsText}`,
    ].join("\n");

    const tgRes = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(telegramToken)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: telegramChatId,
          text: telegramPayloadText,
          disable_web_page_preview: true,
        }),
      },
    );
    if (tgRes.ok) {
      return { sent: true, via: "telegram-bot", recipient: phone.e164 };
    }
    const tgErr = await tgRes.text();
    return {
      sent: false,
      via: "telegram-bot",
      recipient: phone.e164,
      reason: `Telegram Bot: ${tgErr.slice(0, 140)}`,
    };
  }

  // 5. Brevo Transactional SMS (reuses existing BREVO_API_KEY if SMS credits are enabled on Brevo)
  const brevoApiKey = Deno.env.get("BREVO_API_KEY")?.trim();
  if (brevoApiKey) {
    const sender = (Deno.env.get("BREVO_SMS_SENDER")?.trim() || "A2MICROTECH").slice(0, 11);
    const brevoSmsRes = await fetch("https://api.brevo.com/v3/transactionalSMS/sms", {
      method: "POST",
      headers: {
        "api-key": brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        type: "transactional",
        sender,
        recipient: phone.e164,
        content: smsText,
      }),
    });
    if (brevoSmsRes.ok) {
      return { sent: true, via: "brevo-sms", recipient: phone.e164 };
    }
    const brevoSmsErr = await brevoSmsRes.text();
    return {
      sent: false,
      via: "brevo-sms",
      recipient: phone.e164,
      reason: `Brevo SMS: ${brevoSmsErr.slice(0, 140)}`,
    };
  }

  return {
    sent: false,
    via: "none",
    recipient: phone.e164,
    reason: "No SMS provider configured (add TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID, FAST2SMS_API_KEY, TWILIO_*, or SMS_WEBHOOK_URL).",
  };
}

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | null = null;
function getJwks(supabaseUrl: string) {
  if (!cachedJwks) {
    cachedJwks = createRemoteJWKSet(new URL(`${supabaseUrl}/auth/v1/.well-known/jwks.json`));
  }
  return cachedJwks;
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
      return jsonResponse({ ok: false, error: "Supabase service environment missing." }, 500);
    }

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      return jsonResponse({ ok: false, error: "Unauthorized: admin session token required." }, 401);
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    let userId: string | undefined;

    try {
      const { payload } = await jwtVerify(token, getJwks(supabaseUrl), {
        issuer: `${supabaseUrl}/auth/v1`,
        audience: "authenticated",
      });
      if (typeof payload.sub === "string" && payload.sub.length > 0) {
        userId = payload.sub;
      }
    } catch {
      const { data: userData } = await adminClient.auth.getUser(token);
      userId = userData?.user?.id;
    }

    if (!userId) {
      return jsonResponse({ ok: false, error: "Unauthorized: invalid or expired session." }, 401);
    }

    const { data: callerProfile } = await adminClient
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .maybeSingle();

    if (callerProfile?.role !== "admin") {
      return jsonResponse({ ok: false, error: "Forbidden: administrator privileges required." }, 403);
    }

    const body = (await req.json().catch(() => ({}))) as NotifyRequestBody;
    const orderId = (body.orderId || "").trim();
    const orderNumber = (body.orderNumber || "").trim();
    if (!orderId && !orderNumber) {
      return jsonResponse({ ok: false, error: "Missing orderId or orderNumber." }, 400);
    }

    const baseQuery = adminClient
      .from("orders")
      .select(
        "id, order_number, first_name, last_name, email, phone, address, city, state, pincode, payment_method, total_amount, status, order_items(product_name, unit_price, quantity, subtotal)",
      );

    const { data: order, error: orderErr } = await (orderId
      ? baseQuery.eq("id", orderId)
      : baseQuery.eq("order_number", orderNumber)
    ).maybeSingle();

    if (orderErr || !order) {
      return jsonResponse({ ok: false, error: "Order not found." }, 404);
    }

    const verifiedOrder = order as VerifiedOrderRow;
    const effectiveStatus = (body.status || verifiedOrder.status || "Order Confirm").trim();

    const { data: adminProfile } = await adminClient
      .from("profiles")
      .select("email")
      .eq("role", "admin")
      .limit(1)
      .maybeSingle();

    const senderEmail =
      Deno.env.get("SENDER_EMAIL")?.trim() ||
      (adminProfile?.email ? String(adminProfile.email).trim() : "") ||
      "akashchechare9937@gmail.com";

    const copy = getStatusCopy(
      effectiveStatus,
      verifiedOrder.order_number,
      Number(verifiedOrder.total_amount || 0),
      (verifiedOrder.first_name || "").trim(),
    );

    const html = buildCustomerEmailHtml(verifiedOrder, effectiveStatus, copy);

    const [emailOutcome, smsOutcome] = await Promise.all([
      sendCustomerEmail(
        (verifiedOrder.email || "").trim(),
        senderEmail,
        copy.subject,
        html,
        verifiedOrder,
        effectiveStatus,
      ),
      sendCustomerSms(
        (verifiedOrder.phone || "").trim(),
        copy.smsText,
        verifiedOrder,
        effectiveStatus,
        adminClient,
      ),
    ]);

    return jsonResponse({
      ok: emailOutcome.sent || smsOutcome.sent,
      orderNumber: verifiedOrder.order_number,
      status: effectiveStatus,
      email: emailOutcome,
      sms: smsOutcome,
    });
  } catch (err) {
    return jsonResponse(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      500,
    );
  }
});
