export const RAZORPAY_KEY_ID = (
  (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined) || ''
).trim();

export interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id?: string;
  razorpay_signature?: string;
}

export interface OpenRazorpayOptions {
  amount: number; // in INR (e.g., 599 for ₹599)
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  };
  description?: string;
  onStatusChange?: (status: string) => void;
  onSuccess: (response: RazorpaySuccessResponse) => void | Promise<void>;
  onDismiss?: () => void;
  onError?: (error: unknown) => void;
}

interface CreateOrderResponse {
  order_id?: string;
  amount?: number;
  currency?: string;
  error?: string;
}

interface VerifyPaymentResponse {
  verified?: boolean;
  error?: string;
}

/**
 * Ensures the Razorpay checkout script is loaded into the browser window.
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

async function createRazorpayOrder(amountInPaise: number, receipt: string) {
  const response = await fetch('/api/create-order', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as CreateOrderResponse;
  if (!response.ok || !data.order_id || !data.amount || !data.currency) {
    throw new Error(data.error || 'Unable to create Razorpay payment order.');
  }

  return {
    order_id: data.order_id,
    amount: data.amount,
    currency: data.currency,
  };
}

async function verifyRazorpayPayment(payload: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<void> {
  const response = await fetch('/api/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as VerifyPaymentResponse;
  if (!response.ok || data.verified !== true) {
    throw new Error(
      data.error || 'Payment signature verification failed. Order was not marked as paid.'
    );
  }
}

/**
 * Opens Razorpay Standard Checkout popup with server-side order creation and signature verification.
 * Supports UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards (RuPay, Visa, Mastercard),
 * NetBanking across 50+ Indian banks, and Digital Wallets.
 */
export async function openRazorpayCheckout(
  opts: OpenRazorpayOptions
): Promise<boolean> {
  if (!RAZORPAY_KEY_ID) {
    opts.onError?.(
      new Error('Razorpay Key ID is not configured (VITE_RAZORPAY_KEY_ID).')
    );
    return false;
  }

  // Amount in subunits (paise for INR, 1 INR = 100 paise)
  const amountInPaise = Math.round(opts.amount * 100);
  if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
    opts.onError?.(new Error('Minimum payable amount for Razorpay is ₹1.00 (100 paise).'));
    return false;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    opts.onError?.(
      new Error('Razorpay SDK failed to load. Please check your internet connection.')
    );
    return false;
  }

  try {
    opts.onStatusChange?.('Creating secure Razorpay order...');
    const orderData = await createRazorpayOrder(amountInPaise, opts.orderNumber);

    let paymentCompleted = false;

    const options = {
      key: RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency,
      order_id: orderData.order_id,
      name: 'A2 Microtech Pvt Ltd',
      description:
        opts.description ||
        `Order ${opts.orderNumber} — A2 Microtech Pvt Ltd`,
      image:
        'https://technest-electronic.onrender.com/assets/1735272097163Photodiode_1_1024x1024@2x-BE_kEaDo.webp',
      handler: async (response: RazorpaySuccessResponse) => {
        paymentCompleted = true;
        try {
          opts.onStatusChange?.('Verifying payment signature...');
          const orderId = response.razorpay_order_id || orderData.order_id;
          await verifyRazorpayPayment({
            razorpay_order_id: orderId,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature || '',
          });
          await opts.onSuccess({
            ...response,
            razorpay_order_id: orderId,
          });
        } catch (err) {
          opts.onError?.(err);
        }
      },
      prefill: {
        name: opts.customer.name,
        email: opts.customer.email,
        contact: opts.customer.phone,
      },
      notes: {
        orderNumber: opts.orderNumber,
        customerAddress: opts.customer.address || '',
        merchantName: 'A2 Microtech Pvt Ltd',
        company: 'A2 Microtech Pvt Ltd',
        businessName: 'A2 Microtech Pvt Ltd',
        billedBy: 'A2 Microtech Pvt Ltd',
      },
      theme: {
        color: '#1d4ed8', // Unified Royal Blue matching A2 Microtech theme
        backdrop_color: 'rgba(15, 23, 42, 0.65)',
      },
      modal: {
        backdropclose: false,
        escape: true,
        handleback: true,
        confirm_close: true,
        ondismiss: () => {
          if (!paymentCompleted) {
            opts.onDismiss?.();
          }
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp: unknown) => {
      opts.onError?.(
        (resp as { error?: unknown })?.error || new Error('Payment transaction failed')
      );
    });

    opts.onStatusChange?.('Complete payment in the Razorpay popup...');
    rzp.open();
    return true;
  } catch (err) {
    opts.onError?.(err);
    return false;
  }
}
