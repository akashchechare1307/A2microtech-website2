import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ArrowRight,
  ShoppingBag,
  MessageCircle,
} from 'lucide-react';
import { getStoredOrders, StoredOrder } from '@/lib/products';
import { formatINR } from '@/lib/format';
import { COMPANY } from '@/lib/company';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';

export function MyOrdersPage() {
  usePageMeta({
    title: 'My Orders & Tracking | A2 Microtech',
    description: 'View and track your electronic component orders and invoices.',
    canonicalPath: '/myorders',
    noindex: true,
  });
  const [orders, setOrders] = useState<StoredOrder[]>(() => getStoredOrders());
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const localList = getStoredOrders();
    setOrders(localList);

    if (!user?.email) return;

    let active = true;
    (async () => {
      try {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('email', user.email)
          .order('created_at', { ascending: false })
          .limit(30);

        if (!active || !data) return;

        const map = new Map<string, StoredOrder>();
        for (const o of localList) {
          map.set(o.orderNumber, o);
        }
        for (const row of data as Array<{
          order_number: string;
          created_at: string;
          status: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          address: string;
          city: string;
          state: string;
          pincode: string;
          payment_method: string;
          total_amount: number;
        }>) {
          if (!map.has(row.order_number)) {
            map.set(row.order_number, {
              id: row.order_number,
              orderNumber: row.order_number,
              date: new Date(row.created_at).toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              }),
              status: row.status,
              customer: {
                firstName: row.first_name,
                lastName: row.last_name,
                email: row.email,
                phone: row.phone,
                street: row.address,
                city: row.city,
                state: row.state,
                zipcode: row.pincode,
              },
              items: [],
              paymentMethod: row.payment_method,
              subtotal: Number(row.total_amount),
              shipping: 0,
              total: Number(row.total_amount),
            });
          }
        }
        setOrders(Array.from(map.values()));
      } catch {
        // Local orders already displayed
      }
    })();

    return () => {
      active = false;
    };
  }, [user?.email]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Out for delivery':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Order Confirm':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-amber-100 text-amber-900 border-amber-300';
    }
  };

  return (
    <div className="animate-fade-in min-h-screen bg-slate-50 py-10 lg:py-16">
      <div className="container-app max-w-4xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">My Orders &amp; Tracking</h1>
            <p className="mt-1 text-sm text-slate-500">
              Track the dispatch status of your electronic components and download GST invoices.
            </p>
          </div>
          <Link to="/products" className="btn-secondary text-xs">
            <ShoppingBag className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>

        {/* Orders List */}
        <div className="mt-8 space-y-6">
          {orders.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Package className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">No Orders Placed Yet</h3>
              <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
                You haven't placed an order in this browser yet. Explore our 200+ components or GSM controllers with Cash on Delivery across India.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link to="/products" className="btn-primary">
                  Browse Components Catalog
                </Link>
                <Link to="/gsm-motor-controller" className="btn-kisan">
                  🚜 View GSM Motor Starter
                </Link>
              </div>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-emerald-500 hover:shadow-md"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 bg-slate-50/80 px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">Order Placed</p>
                      <p className="text-xs font-bold text-slate-800">{order.date}</p>
                    </div>
                    <div className="h-6 w-px bg-slate-200" />
                    <div>
                      <p className="text-xs font-medium text-slate-500">Order ID</p>
                      <p className="font-mono text-xs font-bold text-emerald-800">{order.orderNumber}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${getStatusBadge(
                        order.status
                      )}`}
                    >
                      ● {order.status}
                    </span>
                  </div>
                </div>

                {/* Order Body */}
                <div className="p-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    {/* Items preview */}
                    <div className="sm:col-span-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                        Items Ordered ({order.items.length})
                      </p>
                      <div className="space-y-3">
                        {order.items.slice(0, 3).map((it, idx) => (
                          <div key={idx} className="flex items-center gap-3">
                            <img
                              src={it.image}
                              alt={it.name}
                              className="h-12 w-12 rounded-lg border border-slate-200 bg-white object-contain p-1"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/products/gsm-motor-controller.jpg';
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="line-clamp-1 text-sm font-semibold text-slate-900">{it.name}</p>
                              <p className="text-xs text-slate-500">
                                Qty: {it.quantity} × {formatINR(it.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                        {order.items.length > 3 && (
                          <p className="text-xs text-slate-500 font-medium">
                            + {order.items.length - 3} more component(s)
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Total & Action */}
                    <div className="flex flex-col justify-between border-t sm:border-t-0 sm:border-l border-slate-100 pt-4 sm:pt-0 sm:pl-6">
                      <div>
                        <p className="text-xs font-medium text-slate-500">Total Amount</p>
                        <p className="text-2xl font-extrabold text-slate-900">{formatINR(order.total)}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          Payment: <span className="font-semibold text-slate-700">{order.paymentMethod}</span>
                          {order.razorpayPaymentId && (
                            <span className="ml-1.5 inline-flex items-center gap-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                              Paid Online
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="mt-4 space-y-2">
                        <button
                          onClick={() => navigate(`/order/${order.id}`)}
                          className="btn-primary w-full text-xs"
                        >
                          Track Order &amp; Invoice <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={`https://wa.me/${COMPANY.whatsapp}?text=Hello%20A2%20Microtech,%20I%20want%20status%20for%20order%20${order.orderNumber}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                          Track on WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
