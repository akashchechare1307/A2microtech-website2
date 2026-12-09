import crypto from 'node:crypto';
import { requirePostJson, sendJson, type ApiRequest, type ApiResponse } from './_http.js';

interface VerifyPaymentBody extends Record<string, unknown> {
  razorpay_order_id?: unknown;
  razorpay_payment_id?: unknown;
  razorpay_signature?: unknown;
}

/**
 * POST /api/verify-payment
 * Verifies the Razorpay Checkout signature via HMAC-SHA256(order_id + "|" + payment_id, KEY_SECRET).
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  const body = await requirePostJson<VerifyPaymentBody>(req, res);
  if (!body) return;

  const orderId =
    typeof body.razorpay_order_id === 'string' ? body.razorpay_order_id.trim() : '';
  const paymentId =
    typeof body.razorpay_payment_id === 'string' ? body.razorpay_payment_id.trim() : '';
  const signature =
    typeof body.razorpay_signature === 'string' ? body.razorpay_signature.trim() : '';

  if (!orderId || !paymentId || !signature) {
    sendJson(res, 400, {
      verified: false,
      error:
        'Missing required fields: razorpay_order_id, razorpay_payment_id, and razorpay_signature.',
    });
    return;
  }

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keySecret) {
    sendJson(res, 500, {
      verified: false,
      error: 'RAZORPAY_KEY_SECRET is not configured on the server.',
    });
    return;
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const receivedBuf = Buffer.from(signature, 'utf8');
  const signaturesMatch =
    expectedBuf.length === receivedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, receivedBuf);

  if (!signaturesMatch) {
    sendJson(res, 400, {
      verified: false,
      error: 'Invalid Razorpay payment signature. Payment is not verified.',
    });
    return;
  }

  sendJson(res, 200, {
    verified: true,
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
  });
}
