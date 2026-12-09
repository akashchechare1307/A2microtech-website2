import Razorpay from 'razorpay';
import { requirePostJson, sendJson, type ApiRequest, type ApiResponse } from './_http.js';

interface CreateOrderBody extends Record<string, unknown> {
  amount?: unknown;
  currency?: unknown;
  receipt?: unknown;
}

interface RazorpaySdkError {
  statusCode?: number;
  error?: {
    description?: string;
    reason?: string;
    code?: string;
  };
  message?: string;
}

/**
 * POST /api/create-order
 * Creates a Razorpay Order server-side using RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const body = await requirePostJson<CreateOrderBody>(req, res);
  if (!body) return;

  const rawAmount = body.amount;
  const numericAmount =
    typeof rawAmount === 'number'
      ? rawAmount
      : typeof rawAmount === 'string' && rawAmount.trim() !== ''
        ? Number(rawAmount)
        : Number.NaN;

  const amount = Math.round(numericAmount);
  if (!Number.isFinite(numericAmount) || amount < 100) {
    sendJson(res, 400, {
      error: 'Invalid amount. Minimum payable amount is 100 paise (INR 1.00).',
    });
    return;
  }

  let currency = 'INR';
  if (typeof body.currency === 'string' && body.currency.trim() !== '') {
    const normalized = body.currency.trim().toUpperCase();
    if (!/^[A-Z]{3}$/.test(normalized)) {
      sendJson(res, 400, { error: 'Invalid currency code. Expected a 3-letter ISO code (e.g., INR).' });
      return;
    }
    currency = normalized;
  }

  const rawReceipt =
    typeof body.receipt === 'string' && body.receipt.trim()
      ? body.receipt.trim()
      : `rcpt_${Date.now()}`;
  const receipt = rawReceipt.slice(0, 40);

  const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();

  if (!keyId || !keySecret) {
    sendJson(res, 401, {
      error: 'Razorpay API credentials are not configured on the server.',
    });
    return;
  }

  try {
    const RazorpayCtor =
      (Razorpay as unknown as { default?: typeof Razorpay }).default ?? Razorpay;
    const razorpay = new RazorpayCtor({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency,
      receipt,
    });

    sendJson(res, 200, {
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    });
  } catch (err: unknown) {
    const sdkErr = err as RazorpaySdkError | undefined;
    const description =
      sdkErr?.error?.description ||
      sdkErr?.message ||
      'Unable to create Razorpay order.';

    if (sdkErr?.statusCode === 401) {
      sendJson(res, 401, { error: description });
      return;
    }

    sendJson(res, 500, { error: description });
  }
}
