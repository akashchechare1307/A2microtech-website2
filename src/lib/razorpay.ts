export const RAZORPAY_KEY_ID =
  (import.meta.env.VITE_RAZORPAY_KEY_ID as string) || 'rzp_test_TmRM2ywUO0mIur';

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
  onSuccess: (response: RazorpaySuccessResponse) => void;
  onDismiss?: () => void;
  onError?: (error: unknown) => void;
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
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Opens Razorpay Standard Checkout popup.
 * Supports UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards (RuPay, Visa, Mastercard),
 * NetBanking across 50+ Indian banks, and Digital Wallets.
 */
export async function openRazorpayCheckout(
  opts: OpenRazorpayOptions
): Promise<boolean> {
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    if (opts.onError) {
      opts.onError(new Error('Razorpay SDK failed to load. Please check your internet connection.'));
    }
    return false;
  }

  // Amount in subunits (paise for INR, 1 INR = 100 paise)
  const amountInPaise = Math.round(opts.amount * 100);

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: amountInPaise,
    currency: 'INR',
    name: 'A2 Microtech Pvt Ltd',
    description:
      opts.description ||
      `Order ${opts.orderNumber} — A2 Microtech Pvt Ltd`,
    image: 'https://technest-electronic.onrender.com/assets/1735272097163Photodiode_1_1024x1024@2x-BE_kEaDo.webp',
    handler: function (response: RazorpaySuccessResponse) {
      opts.onSuccess(response);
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
      color: '#047857', // Emerald-700 matching A2 Microtech branding
      backdrop_color: 'rgba(15, 23, 42, 0.6)',
    },
    modal: {
      backdropclose: false,
      escape: true,
      handleback: true,
      confirm_close: true,
      ondismiss: function () {
        if (opts.onDismiss) {
          opts.onDismiss();
        }
      },
    },
  };

  try {
    if (!window.Razorpay) {
      throw new Error('Razorpay is not available');
    }
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (resp: unknown) {
      if (opts.onError) {
        opts.onError((resp as { error?: unknown })?.error || new Error('Payment transaction failed'));
      }
    });
    rzp.open();
    return true;
  } catch (err) {
    if (opts.onError) {
      opts.onError(err);
    }
    return false;
  }
}
