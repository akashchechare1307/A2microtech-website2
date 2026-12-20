import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ShoppingBag,
  Loader2,
  Copy,
  CreditCard,
  ShieldCheck,
  Lock,
  Zap,
  Sparkles,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Truck,
  Building2,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import { COMPANY } from '@/lib/company';
import { saveStoredOrder } from '@/lib/products';
import { notifyAdminsOfNewOrder, parseAdminAlertEmails } from '@/lib/orderNotifications';
import { openRazorpayCheckout, RAZORPAY_KEY_ID } from '@/lib/razorpay';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/hooks/useAuth';
import { useStoreConfig } from '@/hooks/useStoreConfig';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: 'Razorpay' | 'Cash on Delivery' | 'UPI / QR Code';
  utr: string;
}

const EMPTY: FormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  paymentMethod: 'Razorpay',
  utr: '',
};

export function CheckoutPage() {
  usePageMeta({
    title: 'Checkout | A2 Microtech Electronics',
    description: 'Complete your A2 Microtech Electronics order with Cash on Delivery, UPI, or Razorpay.',
    canonicalPath: '/checkout',
    noindex: true,
  });
  const { items, cartTotal, clearCart } = useCart();
  const { user, profile } = useAuth();
  const { siteConfig } = useStoreConfig();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormData>(EMPTY);
  const prefilledRef = useRef(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittingMsg, setSubmittingMsg] = useState('Processing...');
  const [error, setError] = useState<string | null>(null);
  const [upiCopied, setUpiCopied] = useState(false);

  const { commerce } = siteConfig;
  const freeThreshold = commerce.freeShippingAbove;
  const shipping = cartTotal > freeThreshold ? 0 : commerce.shippingFee;
  const grandTotal = cartTotal + shipping;

  useEffect(() => {
    if (!user || !profile || prefilledRef.current) return;
    prefilledRef.current = true;
    const parts = (profile.full_name || '').trim().split(/\s+/);
    const first = parts[0] || '';
    const last = parts.slice(1).join(' ') || '';
    setForm((prev) => ({
      ...prev,
      firstName: prev.firstName || first,
      lastName: prev.lastName || last,
      email: prev.email || profile.email || user.email || '',
      phone: prev.phone || profile.phone || '',
      address: prev.address || profile.address || '',
      city: prev.city || profile.city || '',
      state: prev.state || profile.state || '',
      pincode: prev.pincode || profile.pincode || '',
    }));
  }, [user, profile]);

  useEffect(() => {
    const enabledMethods: FormData['paymentMethod'][] = [];
    if (commerce.razorpayEnabled) enabledMethods.push('Razorpay');
    if (commerce.codEnabled) enabledMethods.push('Cash on Delivery');
    if (commerce.upiEnabled) enabledMethods.push('UPI / QR Code');
    if (enabledMethods.length > 0 && !enabledMethods.includes(form.paymentMethod)) {
      setForm((prev) => ({ ...prev, paymentMethod: enabledMethods[0] }));
    }
  }, [commerce.razorpayEnabled, commerce.codEnabled, commerce.upiEnabled, form.paymentMethod]);

  const update = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validate = (): boolean => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Please enter your full first and last name.');
      return false;
    }
    if (!form.email.trim() || !form.email.includes('@')) {
      setError('Please enter a valid email address.');
      return false;
    }
    const cleanPhone = form.phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile phone number.');
      return false;
    }
    if (
      !form.address.trim() ||
      !form.city.trim() ||
      !form.state.trim() ||
      !form.pincode.trim()
    ) {
      setError('Please fill in all shipping address fields.');
      return false;
    }
    if (form.paymentMethod === 'UPI / QR Code' && form.utr.trim().length < 10) {
      setError(
        'Please enter the 12-digit UPI UTR / Transaction ID after scanning the QR code.'
      );
      return false;
    }
    setError(null);
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || items.length === 0) return;

    setError(null);
    const orderNumber = `A2-${Date.now().toString().slice(-6)}`;
    const orderDate = new Date().toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    const persistAndNotifyOrder = async (opts: {
      localStatus: string;
      dbStatus: string;
      localPaymentMethod: string;
      dbPaymentMethod: string;
      paymentStatus: 'Paid' | 'Pending';
      razorpayPaymentId?: string;
      razorpayOrderId?: string;
      utr?: string;
    }) => {
      const orderItemsSummary = items.map((it) => ({
        productId: it.product.id,
        name: it.product.name,
        price: Number(it.product.price),
        quantity: it.quantity,
        image: it.product.image || '',
      }));

      // Save locally for instant order receipt / tracking
      saveStoredOrder({
        id: orderNumber,
        orderNumber,
        date: orderDate,
        status: opts.localStatus,
        customer: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          street: form.address,
          city: form.city,
          state: form.state,
          zipcode: form.pincode,
        },
        items: orderItemsSummary,
        paymentMethod: opts.localPaymentMethod,
        paymentStatus: opts.paymentStatus,
        razorpayPaymentId: opts.razorpayPaymentId,
        razorpayOrderId: opts.razorpayOrderId,
        utr: opts.utr,
        subtotal: cartTotal,
        shipping,
        total: grandTotal,
      });

      // Persist order + itemized line items to Supabase
      try {
        const basePayload = {
          order_number: orderNumber,
          first_name: form.firstName,
          last_name: form.lastName,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          payment_method: opts.dbPaymentMethod,
          total_amount: grandTotal,
          status: opts.dbStatus,
        };
        let orderRes = await supabase
          .from('orders')
          .insert(user ? { ...basePayload, user_id: user.id } : basePayload)
          .select()
          .single();
        if (orderRes.error && user) {
          orderRes = await supabase.from('orders').insert(basePayload).select().single();
        }
        const orderData = orderRes.data;

        if (orderData) {
          const orderItems = items.map((item) => ({
            order_id: orderData.id,
            product_id: item.product.dbId ?? null,
            product_name: item.product.name,
            product_image: item.product.image,
            unit_price: Number(item.product.price),
            quantity: item.quantity,
            subtotal: Number(item.product.price) * item.quantity,
          }));
          await supabase.from('order_items').insert(orderItems);
        }
      } catch {
        // Local order snapshot already preserved
      }

      // Send email alert with full order details to all configured admins (non-blocking race cap)
      const notifyTask = notifyAdminsOfNewOrder({
        orderNumber,
        orderDate,
        status: opts.localStatus,
        customerName: `${form.firstName} ${form.lastName}`.trim(),
        customerEmail: form.email.trim(),
        customerPhone: form.phone.trim(),
        fullAddress: `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
        paymentMethod: opts.dbPaymentMethod,
        paymentRef: opts.razorpayPaymentId || opts.utr,
        subtotal: cartTotal,
        shipping,
        total: grandTotal,
        items: orderItemsSummary.map((it) => ({
          name: it.name,
          price: it.price,
          quantity: it.quantity,
          subtotal: it.price * it.quantity,
        })),
        recipientEmails: parseAdminAlertEmails(commerce.orderAlertEmails),
      }).catch(() => null);

      await Promise.race([
        notifyTask,
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    };

    // 1. ONLINE PAYMENT VIA RAZORPAY GATEWAY
    if (form.paymentMethod === 'Razorpay') {
      setSubmitting(true);
      setSubmittingMsg('Launching Razorpay Secure Gateway...');

      const opened = await openRazorpayCheckout({
        amount: grandTotal,
        orderNumber,
        customer: {
          name: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: `${form.address}, ${form.city}, ${form.state} - ${form.pincode}`,
        },
        description: `Order ${orderNumber} (${items.length} items) - A2 Microtech`,
        onStatusChange: (msg) => setSubmittingMsg(msg),
        onSuccess: async (res) => {
          setSubmittingMsg('Payment Verified! Saving order & notifying A2 Microtech...');
          await persistAndNotifyOrder({
            localStatus: 'Paid',
            dbStatus: 'Paid',
            localPaymentMethod: 'Online Payment (Razorpay)',
            dbPaymentMethod: `Online Payment (Razorpay - ${res.razorpay_payment_id})`,
            paymentStatus: 'Paid',
            razorpayPaymentId: res.razorpay_payment_id,
            razorpayOrderId: res.razorpay_order_id,
          });
          clearCart();
          setSubmitting(false);
          navigate(
            `/order/${orderNumber}?payment_id=${res.razorpay_payment_id}`,
            { replace: true },
          );
        },
        onDismiss: () => {
          setSubmitting(false);
          setError(
            'Payment window was closed. You can retry paying with Razorpay or switch to Cash on Delivery (COD).'
          );
        },
        onError: (err: unknown) => {
          setSubmitting(false);
          const errorObj = err as { description?: string; message?: string } | undefined;
          setError(
            `Payment did not go through: ${
              errorObj?.description || errorObj?.message || 'Please retry or select Cash on Delivery.'
            }`
          );
        },
      });

      if (!opened) {
        setSubmitting(false);
      }
      return;
    }

    // 2. CASH ON DELIVERY OR DIRECT UPI QR CODE
    setSubmitting(true);
    setSubmittingMsg('Confirming order & emailing A2 Microtech admins...');

    await persistAndNotifyOrder({
      localStatus: 'Order Placed',
      dbStatus: 'Pending',
      localPaymentMethod: form.paymentMethod,
      dbPaymentMethod:
        form.paymentMethod === 'UPI / QR Code' && form.utr.trim()
          ? `UPI / QR Code (UTR: ${form.utr.trim()})`
          : form.paymentMethod,
      paymentStatus: 'Pending',
      utr: form.paymentMethod === 'UPI / QR Code' ? form.utr.trim() : undefined,
    });

    clearCart();
    setSubmitting(false);
    navigate(`/order/${orderNumber}`, { replace: true });
  };

  if (items.length === 0) {
    return (
      <div className="container-app flex flex-col items-center justify-center py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
          <ShoppingBag className="h-8 w-8 text-slate-400" />
        </div>
        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Your cart is empty
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Add some products before checking out.
        </p>
        <Link to="/products" className="mt-6 btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in min-h-screen bg-slate-50">
      <div className="container-app py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-800">
            <ShieldCheck className="h-4 w-4 text-blue-700" />
            <span>256-Bit SSL Encrypted &amp; Verified Checkout</span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Complete Your Order
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Fast checkout in 3 simple steps — instant UPI / Cards via Razorpay or Cash on Delivery across India.
        </p>

        {/* Clean 3-Step Checkout Progress Bar */}
        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">
              1
            </span>
            <span className="truncate">Contact &amp; Delivery</span>
          </div>
          <div className="flex items-center gap-2 font-bold text-slate-900">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white">
              2
            </span>
            <span className="truncate">Payment Method</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-slate-500">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-black text-slate-700">
              3
            </span>
            <span className="truncate">Confirm &amp; Dispatch</span>
          </div>
        </div>

        {!user ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs">
            <span className="text-slate-700 font-medium">
              Have an A2 Microtech account? Sign in to auto-fill your saved address &amp; sync orders.
            </span>
            <Link
              to="/login?redirect=/checkout"
              className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-1.5 font-bold transition-colors"
            >
              Sign In / Register
            </Link>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-xs text-slate-800">
            <span>
              Signed in as <strong>{profile?.full_name || user.email}</strong> ({user.email})
            </span>
            <Link to="/account" className="font-bold text-blue-700 hover:underline">
              Manage Saved Address
            </Link>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3"
        >
          {/* Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact */}
            <div className="card p-4 sm:p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white flex flex-wrap items-center justify-between gap-2">
                <span>1. Contact Information</span>
                <span className="text-xs font-normal text-slate-500">* Required</span>
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    First Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) => update('firstName', e.target.value)}
                    className="input-field"
                    placeholder="e.g. Rahul"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.lastName}
                    onChange={(e) => update('lastName', e.target.value)}
                    className="input-field"
                    placeholder="e.g. Patil"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    className="input-field"
                    placeholder="e.g. rahul@example.com"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">Order invoice will be sent here.</p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    Mobile Phone (10 Digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={14}
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    className="input-field font-mono font-medium"
                    placeholder="e.g. 9876543210"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">Courier delivery alerts &amp; OTP will be sent here.</p>
                </div>
              </div>
            </div>

            {/* Shipping */}
            <div className="card p-4 sm:p-6">
              <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white flex flex-wrap items-center justify-between gap-2">
                <span>2. Delivery / Shipping Address</span>
                <span className="text-xs text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-1">
                  <Truck className="h-3.5 w-3.5" /> All India Pincodes Covered
                </span>
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-600">
                    House / Shop / Flat No, Street, Farm Landmark *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                    className="input-field"
                    placeholder="e.g. Plot No. 24, Near Grampanchayat / College Hostel"
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      City / Village / Taluka *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => update('city', e.target.value)}
                      className="input-field"
                      placeholder="e.g. Pune"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      State *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.state}
                      onChange={(e) => update('state', e.target.value)}
                      className="input-field"
                      placeholder="e.g. Maharashtra"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-600">
                      Pincode (6 Digits) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) => update('pincode', e.target.value)}
                      className="input-field font-mono font-medium"
                      placeholder="e.g. 411062"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="card p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900">
                  3. Payment Method
                </h2>
                <div className="flex items-center gap-1 text-[11px] font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                  <Lock className="h-3 w-3 text-blue-600" />
                  Razorpay Verified
                </div>
              </div>

              <div className="space-y-3">
                {/* 1. RAZORPAY GATEWAY (RECOMMENDED) */}
                {commerce.razorpayEnabled && (
                <label
                  className={`relative flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all ${
                    form.paymentMethod === 'Razorpay'
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="Razorpay"
                    checked={form.paymentMethod === 'Razorpay'}
                    onChange={(e) => update('paymentMethod', e.target.value as FormData['paymentMethod'])}
                    className="accent-blue-600 mt-1 h-4 w-4"
                  />
                  <div className="w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <span>Pay Online (UPI, Cards &amp; NetBanking)</span>
                        <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                          FASTEST
                        </span>
                      </p>
                      <span className="text-[11px] font-bold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                        Instant Confirmation
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      Scan QR or pay smoothly with <strong>GPay, PhonePe, Paytm</strong>, RuPay / Visa / Mastercard, or 50+ Indian NetBanking options.
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-bold text-slate-700 border border-slate-200 shadow-2xs">
                        <Smartphone className="h-3 w-3 text-blue-600" /> UPI Apps &amp; QR
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-bold text-slate-700 border border-slate-200 shadow-2xs">
                        <CreditCard className="h-3 w-3 text-slate-700" /> Cards
                      </span>
                      <span className="inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-[11px] font-bold text-slate-700 border border-slate-200 shadow-2xs">
                        <Building2 className="h-3 w-3 text-amber-600" /> NetBanking
                      </span>
                    </div>

                    {form.paymentMethod === 'Razorpay' && (
                      <div className="mt-3 rounded-lg border border-blue-200 bg-white px-3 py-2 text-[11px] text-slate-600 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <Sparkles className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                          {RAZORPAY_KEY_ID
                            ? 'One-click secure payment popup opens when you press Pay.'
                            : 'Online gateway awaiting server key configuration.'}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded shrink-0">
                          100% Protected
                        </span>
                      </div>
                    )}
                  </div>
                </label>
                )}

                {/* 2. CASH ON DELIVERY */}
                {commerce.codEnabled && (
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all ${
                    form.paymentMethod === 'Cash on Delivery'
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Delivery"
                    checked={form.paymentMethod === 'Cash on Delivery'}
                    onChange={(e) => update('paymentMethod', e.target.value as FormData['paymentMethod'])}
                    className="accent-blue-600 mt-1 h-4 w-4"
                  />
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-slate-900">
                        Cash on Delivery (COD)
                      </p>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        Pay at Doorstep
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Pay cash or UPI directly to the courier when your parcel reaches your doorstep.
                    </p>
                  </div>
                </label>
                )}

                {/* 3. DIRECT UPI QR CODE SCAN */}
                {commerce.upiEnabled && (
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all ${
                    form.paymentMethod === 'UPI / QR Code'
                      ? 'border-blue-600 bg-blue-50/50 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="UPI / QR Code"
                    checked={form.paymentMethod === 'UPI / QR Code'}
                    onChange={(e) => update('paymentMethod', e.target.value as FormData['paymentMethod'])}
                    className="accent-blue-600 mt-1 h-4 w-4"
                  />
                  <div className="w-full">
                    <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>Direct UPI QR Code Scan</span>
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        Manual UTR
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Scan store QR code with any UPI app and enter the 12-digit UTR reference number.
                    </p>

                    {form.paymentMethod === 'UPI / QR Code' && (
                      <div className="mt-4 rounded-xl border border-blue-200 bg-white p-4 shadow-sm">
                        <div className="flex flex-col sm:flex-row items-center gap-4">
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                              `upi://pay?pa=9175702325@okbizaxis&pn=A2%20Microtech%20Pvt%20Ltd&am=${grandTotal}&cu=INR`
                            )}`}
                            alt="UPI QR Code"
                            className="h-32 w-32 rounded-lg border border-slate-200 p-1"
                          />
                          <div className="space-y-2 text-xs">
                            <p className="font-bold text-slate-900">
                              Amount to Pay: <span className="text-blue-700 text-sm font-extrabold">{formatINR(grandTotal)}</span>
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="font-mono bg-slate-100 px-2.5 py-1 rounded text-slate-800 font-bold">
                                9175702325@okbizaxis
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText('9175702325@okbizaxis');
                                  setUpiCopied(true);
                                  setTimeout(() => setUpiCopied(false), 2000);
                                }}
                                className="text-blue-700 font-bold hover:underline flex items-center gap-1"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                {upiCopied ? 'Copied!' : 'Copy'}
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-500">
                              After payment, enter your 12-digit UPI UTR number below:
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 border-t border-slate-100 pt-3">
                          <label className="block text-xs font-bold text-slate-800 mb-1">
                            12-Digit UPI UTR / Transaction Reference Number *
                          </label>
                          <input
                            type="text"
                            name="utr"
                            maxLength={16}
                            placeholder="e.g. 429182910291"
                            value={form.utr}
                            onChange={(e) => update('utr', e.target.value)}
                            className="input-field font-mono font-bold"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </label>
                )}
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24 p-6 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-slate-900 flex items-center justify-between">
                <span>Order Summary</span>
                <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-bold text-blue-800">
                  {items.reduce((s, i) => s + i.quantity, 0)} items
                </span>
              </h2>

              <ul className="mb-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {items.map((item) => (
                  <li key={item.product.id} className="flex gap-3">
                    <img
                      src={item.product.image || ''}
                      alt={item.product.name}
                      className="h-12 w-12 flex-shrink-0 rounded-lg border border-slate-200 bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-xs font-semibold text-slate-900">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity} × {formatINR(Number(item.product.price))}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-900">
                      {formatINR(Number(item.product.price) * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-900">
                    {formatINR(cartTotal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping Across India</span>
                  <span className="font-semibold text-slate-900">
                    {shipping === 0 ? (
                      <span className="text-emerald-700 font-bold">FREE Delivery</span>
                    ) : (
                      formatINR(shipping)
                    )}
                  </span>
                </div>
                {shipping === 0 ? (
                  <p className="text-xs font-semibold text-emerald-700">
                    🎉 Free shipping applied on orders above {formatINR(freeThreshold)}!
                  </p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Add {formatINR(Math.max(0, freeThreshold - cartTotal))} more for FREE shipping
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-base font-bold text-slate-900">Total Payable</span>
                <span className="text-2xl font-extrabold text-slate-950 font-mono">
                  {formatINR(grandTotal)}
                </span>
              </div>

              {error && (
                <div className="mt-3.5 rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700 border border-red-200 space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-600 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  {form.paymentMethod === 'Razorpay' && commerce.codEnabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        update('paymentMethod', 'Cash on Delivery');
                      }}
                      className="text-[11px] font-bold text-blue-700 hover:underline pl-6"
                    >
                      Switch to Cash on Delivery (COD) →
                    </button>
                  )}
                </div>
              )}

              {/* Submit CTA button */}
              <button
                type="submit"
                disabled={submitting}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-bold text-white shadow-md transition-all active:scale-[0.98] disabled:opacity-60 ${
                  form.paymentMethod === 'Razorpay'
                    ? '!bg-blue-600 hover:!bg-blue-700 shadow-blue-600/20'
                    : '!bg-slate-900 hover:!bg-slate-800'
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>{submittingMsg}</span>
                  </>
                ) : form.paymentMethod === 'Razorpay' ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Pay {formatINR(grandTotal)} Securely</span>
                  </>
                ) : form.paymentMethod === 'Cash on Delivery' ? (
                  <>
                    <Check className="h-5 w-5" />
                    <span>Place Order (Cash on Delivery)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Verify UTR &amp; Place Order</span>
                  </>
                )}
              </button>

              <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500 border border-slate-100">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <ShieldCheck className="h-4 w-4 text-blue-600" />
                  <span>100% Genuine Tested Components</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <Zap className="h-4 w-4 text-amber-600" />
                  <span>Dispatched directly from Pune lab</span>
                </div>
                <div className="border-t border-slate-200/60 pt-2 text-center">
                  <p className="font-medium text-slate-700">Need help with payment or ordering?</p>
                  <p className="mt-0.5">
                    Call / WhatsApp:{' '}
                    <a
                      href={`https://wa.me/${COMPANY.whatsapp}?text=Hello%20A2%20Microtech,%20I%20need%20help%20with%20my%20order`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold text-blue-700 hover:underline"
                    >
                      +91 9175702325
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
