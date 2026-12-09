import { formatINR } from './format';
import { supabase } from './supabase';

export interface OrderNotificationItem {
  name: string;
  price: number;
  quantity: number;
  subtotal?: number;
}

export interface OrderNotificationPayload {
  orderNumber: string;
  orderDate: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fullAddress: string;
  paymentMethod: string;
  paymentRef?: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: OrderNotificationItem[];
  recipientEmails?: string[];
  isTest?: boolean;
}

export interface NotificationResult {
  sent: boolean;
  via: 'supabase-edge' | 'formsubmit' | 'none';
  recipients: string[];
  message: string;
}

const DEFAULT_ALERT_EMAILS = ['akashchechare9937@gmail.com', 'avinashghalme8@gmail.com'];

export function parseAdminAlertEmails(raw?: string): string[] {
  if (!raw || !raw.trim()) return DEFAULT_ALERT_EMAILS;
  const parsed = raw
    .split(/[\s,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.includes('@') && email.includes('.'));
  return parsed.length > 0 ? Array.from(new Set(parsed)) : DEFAULT_ALERT_EMAILS;
}

function buildItemsSummaryText(items: OrderNotificationItem[]): string {
  if (!items || items.length === 0) return 'No items listed';
  return items
    .map((item, idx) => {
      const lineTotal = item.subtotal ?? item.price * item.quantity;
      return `${idx + 1}. ${item.name} — Qty: ${item.quantity} × ${formatINR(item.price)} = ${formatINR(lineTotal)}`;
    })
    .join('\n');
}

async function sendViaFormSubmit(
  recipient: string,
  payload: OrderNotificationPayload,
): Promise<{ ok: boolean; detail: string }> {
  const subjectPrefix = payload.isTest ? '[TEST] ' : '';
  const body = {
    _subject: `${subjectPrefix}New Order ${payload.orderNumber} (${formatINR(payload.total)}) — A2 Microtech`,
    _template: 'table',
    _captcha: 'false',
    _replyto: payload.customerEmail || recipient,
    'Order ID': payload.orderNumber,
    'Order Date': payload.orderDate,
    'Order Status': payload.status,
    'Customer Name': payload.customerName,
    'Mobile Phone': payload.customerPhone,
    'Customer Email': payload.customerEmail,
    'Full Delivery Address': payload.fullAddress,
    'Payment Method': payload.paymentRef
      ? `${payload.paymentMethod} (Ref: ${payload.paymentRef})`
      : payload.paymentMethod,
    'Ordered Products': buildItemsSummaryText(payload.items),
    'Items Subtotal': formatINR(payload.subtotal),
    'Shipping Charge': payload.shipping === 0 ? 'FREE' : formatINR(payload.shipping),
    'Grand Total': formatINR(payload.total),
    'Admin Panel': 'https://a2microtech.in/admin',
  };

  const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  if (!response.ok) {
    return { ok: false, detail: text || `HTTP ${response.status}` };
  }
  return { ok: true, detail: text };
}

/**
 * Dispatches real-time new-order notification email to configured A2 Microtech administrators.
 * Attempts server-side Supabase Edge Function first, then falls back cleanly to FormSubmit AJAX.
 */
export async function notifyAdminsOfNewOrder(
  payload: OrderNotificationPayload,
): Promise<NotificationResult> {
  const recipients =
    payload.recipientEmails && payload.recipientEmails.length > 0
      ? payload.recipientEmails
      : DEFAULT_ALERT_EMAILS;

  // 1. Prefer Supabase Edge Function (Brevo, Resend, or Webhook secrets)
  let edgeReason = '';
  try {
    const { data, error } = await supabase.functions.invoke('send-order-email', {
      body: { ...payload, recipientEmails: recipients },
    });
    const edgeData = data as { delivered?: boolean; via?: string; recipientsCount?: number; reason?: string } | null;
    if (!error && edgeData?.delivered) {
      return {
        sent: true,
        via: 'supabase-edge',
        recipients,
        message: `Order alert email sent via ${edgeData.via || 'Supabase Edge Function'} (${edgeData.recipientsCount ?? recipients.length} recipient${(edgeData.recipientsCount ?? recipients.length) === 1 ? '' : 's'}).`,
      };
    }
    if (edgeData?.reason) {
      edgeReason = edgeData.reason;
    } else if (error?.message) {
      edgeReason = error.message;
    }
  } catch (err) {
    edgeReason = err instanceof Error ? err.message : 'Edge function unreachable';
  }

  // 2. Fallback: FormSubmit AJAX endpoint per admin inbox
  const results = await Promise.allSettled(
    recipients.map((email) => sendViaFormSubmit(email, payload)),
  );

  const succeeded = results.filter(
    (r): r is PromiseFulfilledResult<{ ok: boolean; detail: string }> =>
      r.status === 'fulfilled' && r.value.ok,
  );

  if (succeeded.length > 0) {
    const needsActivation = succeeded.some((r) =>
      r.value.detail.toLowerCase().includes('activat'),
    );
    return {
      sent: true,
      via: 'formsubmit',
      recipients,
      message: needsActivation
        ? `Activation email sent to ${recipients.join(', ')} — please click "Activate Form" once in Gmail so future customer orders arrive automatically.`
        : `Order alert email sent to ${recipients.join(', ')}.`,
    };
  }

  return {
    sent: false,
    via: 'none',
    recipients,
    message: edgeReason
      ? `${edgeReason} (FormSubmit fallback server is also offline right now.)`
      : 'Email provider not configured in Supabase Edge Function Secrets yet (and FormSubmit.co is offline).',
  };
}

export interface ChannelDeliveryStatus {
  sent: boolean;
  via: string;
  recipient?: string;
  reason?: string;
}

export interface CustomerStatusNotificationResult {
  email: ChannelDeliveryStatus;
  sms: ChannelDeliveryStatus;
  summary: string;
}

/**
 * Notifies the customer via both Email and SMS when an administrator updates/confirms an order status.
 */
export async function notifyCustomerOrderStatus(
  orderId: string,
  orderNumber: string,
  status: string,
): Promise<CustomerStatusNotificationResult> {
  try {
    const { data, error } = await supabase.functions.invoke('notify-customer-order-status', {
      body: { orderId, orderNumber, status },
    });

    if (error) {
      let detailedMsg = '';
      const errCtx = (error as { context?: unknown }).context;
      if (errCtx && typeof (errCtx as Response).clone === 'function') {
        try {
          const body = (await (errCtx as Response).clone().json()) as { error?: string };
          if (body?.error) detailedMsg = body.error;
        } catch {
          // ignore non-JSON error body
        }
      }
      const msg = detailedMsg || error.message || 'Customer notification request failed.';
      return {
        email: { sent: false, via: 'none', reason: msg },
        sms: { sent: false, via: 'none', reason: msg },
        summary: `Status saved, but customer notification failed: ${msg}`,
      };
    }

    const parsed = data as {
      ok?: boolean;
      error?: string;
      email?: ChannelDeliveryStatus;
      sms?: ChannelDeliveryStatus;
    } | null;

    if (!parsed || parsed.error) {
      const errText = parsed?.error || 'Unexpected Edge Function response.';
      return {
        email: { sent: false, via: 'none', reason: errText },
        sms: { sent: false, via: 'none', reason: errText },
        summary: `Status saved, but notification returned: ${errText}`,
      };
    }

    const email: ChannelDeliveryStatus = parsed.email ?? { sent: false, via: 'none' };
    const sms: ChannelDeliveryStatus = parsed.sms ?? { sent: false, via: 'none' };

    const parts: string[] = [];
    parts.push(
      email.sent
        ? `Email sent (${email.recipient || email.via})`
        : `Email not sent (${email.reason || 'unavailable'})`,
    );
    parts.push(
      sms.sent
        ? sms.via === 'telegram-bot'
          ? `Telegram SMS relay queued (${sms.recipient || 'bot'})`
          : `SMS sent (${sms.recipient || sms.via})`
        : `SMS not sent (${sms.reason || 'configure TELEGRAM_BOT_TOKEN / FAST2SMS_API_KEY / Twilio'})`,
    );

    return {
      email,
      sms,
      summary: `Order ${orderNumber} → "${status}". ${parts.join(' · ')}.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Notification service unreachable';
    return {
      email: { sent: false, via: 'none', reason: msg },
      sms: { sent: false, via: 'none', reason: msg },
      summary: `Status saved, but customer notification failed: ${msg}`,
    };
  }
}
