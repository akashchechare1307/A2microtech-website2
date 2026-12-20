import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  LogOut,
  Package,
  Heart,
  ShieldCheck,
  ChevronDown,
  LogIn,
  Settings,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface AccountMenuButtonProps {
  variant?: 'light' | 'dark';
}

export function AccountMenuButton({ variant = 'light' }: AccountMenuButtonProps) {
  const { user, profile, isAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const isDark = variant === 'dark';

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (!user) {
    return (
      <Link
        to="/login"
        className={`inline-flex h-8 sm:h-auto items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
          isDark
            ? 'border border-slate-800 bg-slate-900/90 text-slate-200 hover:bg-slate-800 hover:text-white'
            : 'border border-slate-200 bg-white text-slate-800 hover:border-orange-500 hover:text-orange-600 shadow-2xs'
        }`}
        aria-label="Sign in or create account"
      >
        <LogIn className={`h-4 w-4 shrink-0 ${isDark ? 'text-orange-400' : 'text-orange-600'}`} />
        <div className="hidden sm:flex flex-col text-left leading-tight">
          <span className={`text-[10px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Hello, Sign in
          </span>
          <span className="text-xs font-bold">Account</span>
        </div>
        <span className="hidden min-[440px]:inline sm:hidden text-[11px]">Sign In</span>
      </Link>
    );
  }

  const displayName =
    profile?.full_name?.trim().split(' ')[0] ||
    user.email?.split('@')[0] ||
    'Account';

  const handleLogout = async () => {
    setOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-xl px-2 sm:px-3 py-1.5 sm:py-2 text-xs whitespace-nowrap transition-colors ${
          isDark
            ? 'border border-slate-700 bg-slate-900 text-white hover:bg-slate-800'
            : 'border border-orange-200 bg-orange-50/70 text-slate-900 hover:bg-orange-100/70 shadow-2xs'
        }`}
      >
        <div
          className={`flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-black ${
            isAdmin
              ? 'bg-amber-500 text-slate-950'
              : 'bg-orange-600 text-white'
          }`}
        >
          {displayName.charAt(0).toUpperCase()}
        </div>

        <div className="hidden sm:flex flex-col text-left leading-tight max-w-[110px]">
          <span className={`text-[10px] truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Hello, {displayName}
          </span>
          <span className="font-bold flex items-center gap-1 truncate">
            {isAdmin ? (
              <>
                <ShieldCheck className="h-3 w-3 text-amber-500 shrink-0" />
                <span>Admin Panel</span>
              </>
            ) : (
              <span>My Account</span>
            )}
          </span>
        </div>

        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 text-slate-900 shadow-2xl z-50 animate-fade-in"
        >
          <div className="rounded-xl bg-slate-50 px-3 py-2.5 mb-1.5 border border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-slate-900 truncate">
                {profile?.full_name || displayName}
              </p>
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  isAdmin
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {isAdmin ? 'Admin' : 'Customer'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-0.5">{user.email}</p>
          </div>

          {isAdmin && (
            <Link
              to="/admin"
              onClick={() => setOpen(false)}
              role="menuitem"
              className="flex items-center gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100 mb-1"
            >
              <Settings className="h-4 w-4 text-amber-600" />
              <span>Admin Control Panel</span>
            </Link>
          )}

          <Link
            to="/account"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            <User className="h-4 w-4 text-emerald-600" />
            <span>My Account &amp; Addresses</span>
          </Link>

          <Link
            to="/myorders"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            <Package className="h-4 w-4 text-blue-600" />
            <span>My Orders &amp; Tracking</span>
          </Link>

          <Link
            to="/wishlist"
            onClick={() => setOpen(false)}
            role="menuitem"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            <Heart className="h-4 w-4 text-rose-500" />
            <span>Saved Wishlist</span>
          </Link>

          <div className="my-1.5 border-t border-slate-100" />

          <button
            type="button"
            onClick={handleLogout}
            role="menuitem"
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
}
