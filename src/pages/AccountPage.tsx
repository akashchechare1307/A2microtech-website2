import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Package,
  MapPin,
  Heart,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShoppingBag,
  Phone,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getStoredOrders, type StoredOrder } from '@/lib/products';
import { fetchOrdersWithItems, mergeLocalAndRemoteOrders } from '@/lib/orders';
import { formatINR } from '@/lib/format';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useWishlist } from '@/context/WishlistContext';

export function AccountPage() {
  usePageMeta({
    title: 'My Account — Orders & Saved Addresses | A2 Microtech',
    description: 'Manage your A2 Microtech customer profile, saved delivery addresses, and order history.',
    canonicalPath: '/account',
    noindex: true,
  });

  const { user, profile, loading, isAdmin, signOut, updateProfile } = useAuth();
  const { ids: wishIds } = useWishlist();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'orders' | 'address'>('orders');
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    address: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        address: profile.address || '',
        city: profile.city || '',
        state: profile.state || 'Maharashtra',
        pincode: profile.pincode || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    if (!user) {
      setLoadingOrders(false);
      return;
    }

    let active = true;
    (async () => {
      setLoadingOrders(true);
      const localOrders = getStoredOrders();

      try {
        const { orders: dbOrders } = await fetchOrdersWithItems({
          email: user.email || undefined,
          limit: 30,
        });
        if (active) {
          setOrders(mergeLocalAndRemoteOrders(localOrders, dbOrders));
        }
      } catch {
        if (active) {
          setOrders(localOrders);
        }
      } finally {
        if (active) {
          setLoadingOrders(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] bg-slate-50 py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <User className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">Sign in to view your Account</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
              Track your orders, manage saved delivery addresses, and check out faster — just like Amazon &amp; Flipkart.
            </p>
          </div>
          <Link
            to="/login?redirect=/account"
            className="btn-primary w-full justify-center py-3 text-xs sm:text-sm"
          >
            <span>Sign In or Create Account</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setSaveError(null);
    const { error } = await updateProfile(form);
    setSaving(false);
    if (error) {
      setSaveError(error);
    } else {
      setSavedNotice('Profile and default shipping address saved! Checkout will auto-fill these details.');
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="container-app max-w-5xl space-y-6">
        {/* Top Account Header */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl font-black text-xl ${
                isAdmin ? 'bg-amber-500 text-slate-950' : 'bg-emerald-600 text-white'
              }`}
            >
              {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                  {profile?.full_name || 'Your Account'}
                </h1>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isAdmin
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {isAdmin ? 'Administrator' : 'Verified Customer'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2.5 text-xs font-black shadow-xs transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Panel</span>
              </Link>
            )}
            <Link
              to="/electronics"
              className="btn-secondary text-xs !py-2.5"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Store Home</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-4 py-2.5 text-xs font-bold transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Quick Amazon/Flipkart Style Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`text-left rounded-2xl border p-5 transition-all ${
              tab === 'orders'
                ? 'border-emerald-500 bg-white shadow-md ring-2 ring-emerald-500/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <Package className="h-6 w-6 text-blue-600 mb-2" />
            <h2 className="text-sm font-black text-slate-900">Your Orders ({orders.length})</h2>
            <p className="text-xs text-slate-500 mt-0.5">Track dispatch, invoices &amp; order history</p>
          </button>

          <button
            type="button"
            onClick={() => setTab('address')}
            className={`text-left rounded-2xl border p-5 transition-all ${
              tab === 'address'
                ? 'border-emerald-500 bg-white shadow-md ring-2 ring-emerald-500/15'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <MapPin className="h-6 w-6 text-emerald-600 mb-2" />
            <h2 className="text-sm font-black text-slate-900">Saved Address &amp; Profile</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile?.city ? `${profile.city}, ${profile.pincode}` : 'Add delivery address for 1-click checkout'}
            </p>
          </button>

          <Link
            to="/wishlist"
            className="text-left rounded-2xl border border-slate-200 bg-white hover:border-rose-300 hover:shadow-md p-5 transition-all"
          >
            <Heart className="h-6 w-6 text-rose-500 mb-2" />
            <h2 className="text-sm font-black text-slate-900">Your Wishlist ({wishIds.length})</h2>
            <p className="text-xs text-slate-500 mt-0.5">View saved components &amp; quick buy</p>
          </Link>
        </div>

        {/* Tab 1: Orders */}
        {tab === 'orders' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900">Recent Orders</h2>
              <Link to="/myorders" className="text-xs font-bold text-emerald-700 hover:underline">
                Open Full Order Tracker →
              </Link>
            </div>

            {loadingOrders ? (
              <div className="py-10 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            ) : orders.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm font-bold text-slate-700">No orders found for {user.email}</p>
                <p className="text-xs text-slate-500">
                  Orders placed with this email address or in this browser appear here automatically.
                </p>
                <Link to="/products" className="btn-primary inline-flex text-xs">
                  Shop Electronic Components
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.orderNumber}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 transition-colors shadow-2xs"
                  >
                    {/* Order Summary Top Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 sm:px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs sm:text-sm font-black text-emerald-800">
                          {order.orderNumber}
                        </span>
                        <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {order.status}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Placed on {order.date}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-black text-slate-900 font-mono">
                          {formatINR(order.total)}
                        </span>
                        <Link
                          to={`/order/${order.orderNumber}`}
                          className="btn-secondary !py-1.5 !px-3 text-xs whitespace-nowrap"
                        >
                          Track / Invoice
                        </Link>
                      </div>
                    </div>

                    {/* Product Items + Delivery Address Details */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 sm:p-5 text-xs">
                      {/* Ordered Products */}
                      <div className="md:col-span-7 space-y-2.5 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Ordered Items ({order.items.length})
                        </p>
                        {order.items.length === 0 ? (
                          <p className="text-slate-500 italic">
                            Open Track / Invoice to view full item breakdown.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {order.items.map((it, idx) => (
                              <div key={idx} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-2">
                                <img
                                  src={it.image || '/products/gsm-motor-controller.jpg'}
                                  alt={it.name}
                                  className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-0.5 shrink-0"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = '/products/gsm-motor-controller.jpg';
                                  }}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-slate-900 truncate">{it.name}</p>
                                  <p className="text-[11px] text-slate-500 font-mono">
                                    Qty: {it.quantity} × {formatINR(it.price)} ={' '}
                                    <strong className="text-slate-800">{formatINR(it.price * it.quantity)}</strong>
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Delivery Address & Payment */}
                      <div className="md:col-span-5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 space-y-2 min-w-0">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          Delivery &amp; Payment Details
                        </p>
                        <p className="font-bold text-slate-900">
                          {[order.customer.firstName, order.customer.lastName].filter(Boolean).join(' ') || 'Customer'}
                        </p>
                        <p className="flex items-start gap-1.5 text-slate-600 leading-relaxed">
                          <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="break-words">
                            {[
                              order.customer.street,
                              order.customer.city,
                              order.customer.state,
                              order.customer.zipcode ? `- ${order.customer.zipcode}` : '',
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </p>
                        {order.customer.phone && (
                          <p className="flex items-center gap-1.5 text-slate-700 font-mono">
                            <Phone className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                            <span>{order.customer.phone}</span>
                          </p>
                        )}
                        <p className="flex items-center gap-1.5 text-slate-600 pt-1 border-t border-slate-200/80">
                          <CreditCard className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">{order.paymentMethod}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Address & Profile */}
        {tab === 'address' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg font-black text-slate-900 mb-1">
              Default Delivery Address &amp; Contact Details
            </h2>
            <p className="text-xs text-slate-500 mb-6">
              Save your address once and it will automatically fill in during checkout.
            </p>

            {savedNotice && (
              <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{savedNotice}</span>
              </div>
            )}
            {saveError && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                {saveError}
              </div>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                    className="input-field"
                    placeholder="Full name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Phone</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Street / House / Village / Taluka Address
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                  className="input-field"
                  placeholder="House no., street, landmark"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-field"
                    placeholder="Pune"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
                    className="input-field"
                    placeholder="Maharashtra"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    value={form.pincode}
                    onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))}
                    className="input-field"
                    placeholder="411062"
                    maxLength={6}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="btn-primary text-xs px-6 py-3"
              >
                {saving ? 'Saving...' : 'Save Address & Profile'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
