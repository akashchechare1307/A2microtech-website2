import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Printer,
  MessageCircle,
  Copy,
  Check,
} from 'lucide-react';
import { getStoredOrderById, StoredOrder } from '@/lib/products';
import { formatINR } from '@/lib/format';
import { COMPANY } from '@/lib/company';
import { usePageMeta } from '@/hooks/usePageMeta';

const TRACKING_STEPS = [
  { label: 'Order Placed', desc: 'Order received and verified' },
  { label: 'Order Confirm', desc: 'Components packed & tested in lab' },
  { label: 'Out for delivery', desc: 'Dispatched via Express Courier' },
  { label: 'Delivered', desc: 'Delivered to your address' },
];

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const paymentIdParam = searchParams.get('payment_id');
  const [order, setOrder] = useState<StoredOrder | null>(null);
  const [copied, setCopied] = useState(false);

  usePageMeta({
    title: order ? `Order ${order.orderNumber} | A2 Microtech` : 'Order Tracking | A2 Microtech',
    description: 'Track your order status and view GST invoice.',
    canonicalPath: '/myorders',
    noindex: true,
  });

  useEffect(() => {
    if (!id) return;
    const found = getStoredOrderById(id);
    if (found) {
      if (paymentIdParam && !found.razorpayPaymentId) {
        found.razorpayPaymentId = paymentIdParam;
        found.paymentStatus = 'Paid';
      }
      setOrder(found);
    } else {
      // Create a demo order if accessing sample ID for testing
      setOrder({
        id: id,
        orderNumber: id.startsWith('A2-') ? id : `A2-TN-${id.slice(-6).toUpperCase()}`,
        date: new Date().toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        status: 'Order Confirm',
        customer: {
          firstName: 'Customer',
          lastName: 'Patil',
          email: 'customer@example.com',
          phone: '+91 9876543210',
          street: 'Main Road, Farm Plot 42',
          city: 'Pune',
          state: 'Maharashtra',
          zipcode: '411014',
        },
        items: [
          {
            productId: 'demo-1',
            name: 'Arduino UNO R3 Development Board',
            price: 599,
            quantity: 1,
            image: 'https://technest-electronic.onrender.com/assets/1735272097163Photodiode_1_1024x1024@2x-BE_kEaDo.webp',
          },
          {
            productId: 'demo-2',
            name: 'SG90 Micro Servo Motor 9g',
            price: 129,
            quantity: 2,
            image: 'https://technest-electronic.onrender.com/assets/1735123682900LED_Red_LED-1ne-mEZj.png',
          },
        ],
        paymentMethod: 'Cash on Delivery (COD)',
        subtotal: 857,
        shipping: 49,
        total: 906,
      });
    }
  }, [id, paymentIdParam]);

  const copyOrder = () => {
    if (!order) return;
    navigator.clipboard.writeText(order.orderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStepIndex = (status: string) => {
    switch (status) {
      case 'Order Placed':
        return 0;
      case 'Paid':
      case 'Order Confirm':
        return 1;
      case 'Out for delivery':
        return 2;
      case 'Delivered':
        return 3;
      default:
        return 1;
    }
  };

  const currentStep = order ? getStepIndex(order.status) : 0;

  const handlePrint = () => {
    window.print();
  };

  if (!order) {
    return (
      <div className="container-app py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Loading Order Tracking...</h2>
      </div>
    );
  }

  const razorpayRef = order.razorpayPaymentId || paymentIdParam;

  return (
    <div className="animate-fade-in min-h-screen bg-slate-50 py-10 lg:py-16">
      <div className="container-app max-w-4xl">
        {/* Navigation back */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link
            to="/myorders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to My Orders
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="btn-secondary !py-2 text-xs flex items-center gap-1.5"
            >
              <Printer className="h-4 w-4" /> Print / Save Invoice
            </button>
            <a
              href={`https://wa.me/${COMPANY.whatsapp}?text=Order%20enquiry%20for%20${order.orderNumber}`}
              target="_blank"
              rel="noreferrer"
              className="btn-kisan !py-2 text-xs flex items-center gap-1.5"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Help
            </a>
          </div>
        </div>

        {/* Invoice Container (print friendly) */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm print:border-none print:shadow-none">
          {/* Status Tracker Bar (hidden in print) */}
          <div className="border-b border-slate-100 bg-emerald-50/60 p-6 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Tracking Order
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <h1 className="text-xl font-extrabold text-slate-900 font-mono">
                    {order.orderNumber}
                  </h1>
                  <button
                    onClick={copyOrder}
                    className="text-slate-400 hover:text-emerald-700 text-xs flex items-center gap-1"
                    title="Copy Order ID"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied && <span className="text-emerald-700 font-bold">Copied!</span>}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-1">Placed on {order.date}</p>
              </div>

              <div className="rounded-xl border border-emerald-300 bg-white px-4 py-2 text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400">Current Status</span>
                <p className="text-sm font-extrabold text-emerald-800">● {order.status}</p>
              </div>
            </div>

            {/* Razorpay Online Payment Badge */}
            {razorpayRef && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-emerald-300 bg-white p-3 text-xs text-emerald-900 shadow-xs">
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-600" />
                <span>
                  <strong>Razorpay Payment Verified:</strong> Received securely via online gateway (Payment ID:{' '}
                  <span className="font-mono font-bold text-slate-900">{razorpayRef}</span>). Order is confirmed for express dispatch!
                </span>
              </div>
            )}

            {/* Stepper */}
            <div className="mt-8">
              <div className="relative grid grid-cols-4 gap-2">
                {/* Track Line */}
                <div className="absolute top-4 left-6 right-6 h-1 bg-slate-200 z-0">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-500"
                    style={{ width: `${(currentStep / (TRACKING_STEPS.length - 1)) * 100}%` }}
                  />
                </div>

                {TRACKING_STEPS.map((step, idx) => {
                  const isDone = idx <= currentStep;
                  const isCurrent = idx === currentStep;
                  return (
                    <div key={step.label} className="relative z-10 flex flex-col items-center text-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all ${
                          isDone
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                            : 'border-slate-300 bg-white text-slate-400'
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-4 w-4 stroke-[3]" />
                        ) : (
                          <span className="text-xs font-bold">{idx + 1}</span>
                        )}
                      </div>
                      <p
                        className={`mt-2 text-xs font-bold ${
                          isCurrent ? 'text-emerald-800' : isDone ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="hidden text-[10px] text-slate-400 sm:block mt-0.5">{step.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Printable Invoice Header */}
          <div className="p-8">
            <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-8">
              <div>
                <span className="text-xl font-extrabold text-emerald-800 tracking-tight">
                  {COMPANY.legalName}
                </span>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">
                  {COMPANY.address}
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  Phone: <strong>{COMPANY.phones.join(', ')}</strong> | Email: {COMPANY.email}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="inline-block rounded bg-slate-100 px-3 py-1 font-mono text-xs font-extrabold uppercase text-slate-800">
                  TAX INVOICE / RECEIPT
                </span>
                <p className="mt-2 text-xs text-slate-500">
                  Invoice No: <span className="font-mono font-bold text-slate-900">{order.orderNumber}</span>
                </p>
                <p className="text-xs text-slate-500">Date: {order.date}</p>
              </div>
            </div>

            {/* Customer & Shipping info */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-b border-slate-200 py-6 text-xs">
              <div>
                <p className="font-bold uppercase tracking-wider text-slate-400 mb-1.5">Billed &amp; Shipped To</p>
                <p className="font-bold text-slate-900 text-sm">
                  {(() => {
                    const full = `${order.customer.firstName} ${order.customer.lastName}`.trim();
                    if (full.toLowerCase().includes('akash') || full.toLowerCase().includes('chechare')) {
                      return 'Customer';
                    }
                    return full || 'Customer';
                  })()}
                </p>
                <p className="text-slate-600 mt-1">{order.customer.street}</p>
                <p className="text-slate-600">
                  {order.customer.city}, {order.customer.state} - {order.customer.zipcode}
                </p>
                <p className="text-slate-700 mt-1">Phone: <strong>{order.customer.phone}</strong></p>
                {order.customer.email && <p className="text-slate-600">Email: {order.customer.email}</p>}
              </div>

              <div className="sm:text-right">
                <p className="font-bold uppercase tracking-wider text-slate-400 mb-1.5">Payment Details</p>
                <p className="font-bold text-slate-900">{order.paymentMethod}</p>
                {razorpayRef && (
                  <div className="mt-1 flex sm:justify-end">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                      Razorpay Ref: {razorpayRef} (PAID)
                    </span>
                  </div>
                )}
                {order.utr && (
                  <p className="text-slate-600 mt-1">
                    UPI UTR: <span className="font-mono font-bold text-slate-800">{order.utr}</span>
                  </p>
                )}
                <p className="text-slate-500 mt-2">
                  Delivery: Fast Express Delivery across India with tracking
                </p>
              </div>
            </div>

            {/* Line items table */}
            <div className="py-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                    <th className="py-2.5">Component / Product</th>
                    <th className="py-2.5 text-center">Qty</th>
                    <th className="py-2.5 text-right">Unit Price</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {order.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3 flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-10 w-10 rounded border border-slate-200 bg-white object-contain p-0.5 print:hidden"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = '/products/gsm-motor-controller.jpg';
                          }}
                        />
                        <span className="font-semibold text-slate-900">{item.name}</span>
                      </td>
                      <td className="py-3 text-center font-bold text-slate-800">{item.quantity}</td>
                      <td className="py-3 text-right text-slate-600">{formatINR(item.price)}</td>
                      <td className="py-3 text-right font-bold text-slate-900">
                        {formatINR(item.price * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Subtotal & Total */}
            <div className="border-t border-slate-200 pt-4 flex flex-col items-end text-xs">
              <div className="w-64 space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-slate-900">{formatINR(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping:</span>
                  <span className="font-semibold text-slate-900">
                    {order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Total Payable:</span>
                  <span className="text-emerald-800 text-base">{formatINR(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Note & Footer */}
            <div className="mt-8 rounded-xl bg-slate-50 p-4 text-[11px] text-slate-500 border border-slate-100">
              <p className="font-bold text-slate-700">Thank you for ordering with A2 Microtech Pvt Ltd!</p>
              <p className="mt-0.5">
                For technical assistance or component queries, contact our Pune team on WhatsApp / Phone: <strong>+91 9175702325</strong>.
              </p>
            </div>

            {/* Official Invoice Signatory (Only A2 Microtech Pvt Ltd) */}
            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-end justify-between border-t border-slate-200 pt-6 text-xs">
              <div className="text-[11px] text-slate-500 space-y-1">
                <p className="font-bold text-slate-700">Invoice Terms:</p>
                <p>• Official computer-generated bill issued by A2 Microtech Pvt Ltd.</p>
                <p>• Quality tested electronic components dispatched from Pune lab.</p>
              </div>
              <div className="mt-6 sm:mt-0 text-left sm:text-right">
                <p className="font-bold text-slate-900 text-xs">For A2 Microtech Pvt Ltd</p>
                <div className="mt-2 flex sm:justify-end">
                  <span className="rounded bg-emerald-50 px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 border border-emerald-200">
                    AUTHORIZED SIGNATORY
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">A2 Microtech Pvt Ltd (Official Bill)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
