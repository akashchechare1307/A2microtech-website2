import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShoppingBag,
  Sparkles,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePageMeta } from '@/hooks/usePageMeta';

type AuthMode = 'customer-signin' | 'customer-signup' | 'admin-signin';

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile, isAdmin, signIn, signUp, signOut, resendConfirmation } = useAuth();

  const initialTab = searchParams.get('tab');
  const redirectParam = searchParams.get('redirect') || '';

  const [mode, setMode] = useState<AuthMode>(
    initialTab === 'admin'
      ? 'admin-signin'
      : initialTab === 'signup'
      ? 'customer-signup'
      : 'customer-signin',
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isEmailUnconfirmed = Boolean(error && error.toLowerCase().includes('confirm'));

  const handleResendConfirmation = async () => {
    setResending(true);
    const { error: resendErr } = await resendConfirmation(email);
    setResending(false);
    if (resendErr) {
      setError(resendErr);
      return;
    }
    setError(null);
    setNotice(
      `Confirmation email resent to ${email.trim().toLowerCase()}. Please click the verification link in that inbox, then sign in.`,
    );
  };

  usePageMeta({
    title:
      mode === 'admin-signin'
        ? 'Admin Portal Sign In | A2 Microtech'
        : mode === 'customer-signup'
        ? 'Create Customer Account | A2 Microtech Electronics'
        : 'Sign In — Customer & Admin | A2 Microtech',
    description:
      'Sign in or register for your A2 Microtech customer account to manage orders and delivery addresses, or sign in as a website administrator.',
    canonicalPath: '/login',
    noindex: true,
  });

  useEffect(() => {
    setError(null);
    setNotice(null);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'customer-signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      setSubmitting(true);
      const res = await signUp({
        email,
        password,
        fullName,
        phone,
      });
      setSubmitting(false);

      if (res.error) {
        setError(res.error);
        return;
      }

      if (res.needsEmailConfirm) {
        setNotice(
          'Account created! Please check your email inbox to confirm your address, then sign in.',
        );
        setMode('customer-signin');
        return;
      }

      navigate(redirectParam || '/account', { replace: true });
      return;
    }

    // Sign in (Customer or Admin)
    setSubmitting(true);
    const { error: signInErr, profile: loadedProfile } = await signIn(email, password);
    setSubmitting(false);

    if (signInErr) {
      if (signInErr.toLowerCase().includes('failed to fetch')) {
        setError(
          'Unable to reach the authentication server (network or configuration error). Please refresh the page or check your internet connection.',
        );
      } else {
        setError(signInErr);
      }
      return;
    }

    if (mode === 'admin-signin') {
      if (loadedProfile?.role !== 'admin') {
        navigate('/admin', { replace: true });
        return;
      }
      navigate(redirectParam || '/admin', { replace: true });
      return;
    }

    if (loadedProfile?.role === 'admin' && redirectParam.startsWith('/admin')) {
      navigate('/admin', { replace: true });
      return;
    }

    navigate(redirectParam || '/account', { replace: true });
  };

  if (user) {
    return (
      <div className="min-h-[75vh] bg-slate-50 py-14 px-4 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm text-center space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            {isAdmin ? <ShieldCheck className="h-7 w-7 text-amber-600" /> : <User className="h-7 w-7" />}
          </div>
          <div>
            <span
              className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                isAdmin ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isAdmin ? 'Signed in as Administrator' : 'Signed in as Customer'}
            </span>
            <h1 className="mt-2 text-xl font-black text-slate-900">
              {profile?.full_name || user.email}
            </h1>
            <p className="text-xs text-slate-500 mt-1">{user.email}</p>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            {isAdmin && (
              <Link
                to="/admin"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-3 text-xs transition-colors"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Open Admin Website &amp; Price Panel</span>
              </Link>
            )}
            <Link
              to="/account"
              className="btn-primary w-full justify-center text-xs py-3"
            >
              <User className="h-4 w-4" />
              <span>Go to My Account &amp; Orders</span>
            </Link>
            <Link
              to="/electronics"
              className="btn-secondary w-full justify-center text-xs py-3"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Continue Shopping</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 py-2"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdminTab = mode === 'admin-signin';

  return (
    <div className="min-h-[82vh] bg-slate-50 py-10 sm:py-14 px-4">
      <div className="container-app max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Benefits Panel (like Amazon/Flipkart) */}
        <div
          className={`lg:col-span-5 rounded-3xl p-7 sm:p-8 text-white shadow-xl border ${
            isAdminTab
              ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/60 border-amber-500/30'
              : 'bg-gradient-to-br from-slate-950 via-[#0a1b2e] to-emerald-950 border-emerald-500/20'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider mb-4 ${
              isAdminTab
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            {isAdminTab ? <ShieldCheck className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
            <span>{isAdminTab ? 'Admin Control Center' : 'A2 Microtech Store Account'}</span>
          </span>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            {isAdminTab
              ? 'Manage Prices, Catalog & Live Website Settings'
              : 'One Account for Orders, Addresses & Fast Checkout'}
          </h2>

          <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
            {isAdminTab
              ? 'Authorized A2 Microtech administrators can update component prices, discounts, stock counts, announcement bars, hero banners, and dispatch statuses in real time.'
              : 'Sign in like Amazon or Flipkart to keep your shipping address saved, track orders from any device, and reorder electronics or GSM pump starters in seconds.'}
          </p>

          <ul className="mt-6 space-y-3 text-xs text-slate-200">
            {(isAdminTab
              ? [
                  'Edit selling price, MRP discount & stock for 200+ items',
                  'Add new electronic parts or update GSM controller pricing',
                  'Edit homepage headlines, banners & shipping fee settings',
                  'Manage & update customer order statuses',
                ]
              : [
                  'Auto-fill shipping details on Cash on Delivery & Razorpay checkout',
                  'Cloud-synced Order History & downloadable GST invoices',
                  'Dedicated Customer dashboard — separate from Admin controls',
                  'Direct Pune WhatsApp & phone support in Marathi, Hindi & English',
                ]
            ).map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    isAdminTab ? 'text-amber-400' : 'text-emerald-400'
                  }`}
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right Side: Interactive Login / Signup Card */}
        <div className="lg:col-span-7 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {/* Top Role Switcher */}
          <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 mb-6">
            <button
              type="button"
              onClick={() => setMode('customer-signin')}
              className={`rounded-xl py-2.5 px-2 text-xs font-bold transition-all ${
                mode === 'customer-signin'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Customer Login
            </button>
            <button
              type="button"
              onClick={() => setMode('customer-signup')}
              className={`rounded-xl py-2.5 px-2 text-xs font-bold transition-all ${
                mode === 'customer-signup'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => setMode('admin-signin')}
              className={`rounded-xl py-2.5 px-2 text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                mode === 'admin-signin'
                  ? 'bg-slate-900 text-amber-400 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Login</span>
            </button>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            {mode === 'customer-signin' && 'Sign in to your Customer Account'}
            {mode === 'customer-signup' && 'Create your A2 Microtech Account'}
            {mode === 'admin-signin' && 'Administrator Sign In'}
          </h1>
          <p className="text-xs text-slate-500 mt-1 mb-6">
            {mode === 'customer-signin' && 'Access your saved delivery addresses, orders, and wishlist.'}
            {mode === 'customer-signup' && 'Free customer account for faster COD & online checkout.'}
            {mode === 'admin-signin' && 'Restricted to verified A2 Microtech administrators only.'}
          </p>

          {notice && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
              <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="font-semibold">{error}</p>
                {isEmailUnconfirmed && (
                  <div className="space-y-2 text-[11px] text-rose-700">
                    <p>
                      This email address has not completed verification yet. Click the link sent to{' '}
                      <strong>{email.trim().toLowerCase()}</strong> or resend it below
                      {isAdminTab ? ' (or confirm the user in your Supabase SQL Editor).' : '.'}
                    </p>
                    <button
                      type="button"
                      disabled={resending}
                      onClick={() => void handleResendConfirmation()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-[11px] font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                    >
                      {resending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Mail className="h-3 w-3" />}
                      <span>{resending ? 'Sending link...' : 'Resend Confirmation Email'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'customer-signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Patil"
                      className="input-field !pl-10"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="input-field !pl-10"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="input-field !pl-10"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="input-field !pl-10"
                  required
                  minLength={6}
                  autoComplete={mode === 'customer-signup' ? 'new-password' : 'current-password'}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 px-6 text-xs sm:text-sm font-black transition-all shadow-md ${
                isAdminTab
                  ? 'bg-slate-900 hover:bg-slate-800 text-amber-400'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Please wait...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'customer-signin' && 'Sign In'}
                    {mode === 'customer-signup' && 'Create Account & Continue'}
                    {mode === 'admin-signin' && 'Sign In to Admin Panel'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>Prefer guest checkout without an account?</span>
            <Link to="/electronics" className="font-bold text-emerald-700 hover:underline">
              Browse Store as Guest →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
