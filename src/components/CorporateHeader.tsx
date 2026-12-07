import { Link, NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Menu,
  X,
  Phone,
  Mail,
  ArrowRight,
  ShoppingBag,
  Search,
} from 'lucide-react';
import { Logo } from './Logo';
import { CORPORATE } from '@/lib/corporateData';
import { QuickSearchModal } from './QuickSearchModal';
import { AccountMenuButton } from './AccountMenuButton';
import { useAuth } from '@/hooks/useAuth';

export function CorporateHeader() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.toLowerCase().startsWith('/admin');
  const { user, profile, isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative whitespace-nowrap text-xs xl:text-[13px] font-semibold tracking-normal transition-colors py-1.5 ${
      isActive
        ? 'text-blue-400 font-bold after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:bg-blue-400 after:rounded-full'
        : 'text-slate-300 hover:text-white'
    }`;

  return (
    <>
      {/* Top Corporate Strip (hidden on Admin workspace & compact screens to keep workspace focused) */}
      {!isAdminRoute && (
        <div className="border-b border-slate-800 bg-[#070e1a] text-slate-300 text-[11px] py-1.5 hidden lg:block">
          <div className="container-app flex items-center justify-between gap-4 whitespace-nowrap">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex items-center gap-1.5 text-slate-300 shrink-0">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <strong className="text-white font-semibold">A2 Microtech</strong> · Pune, India
              </span>
              <span className="hidden xl:inline text-slate-700">|</span>
              <span className="hidden xl:inline text-slate-400 truncate">
                Commercial Division: <span className="text-emerald-400 font-medium">A2 Microtech Electronics</span>
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs shrink-0">
              <a
                href={`tel:${CORPORATE.contact.phones[0].replace(/\s/g, '')}`}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <Phone className="h-3 w-3 text-emerald-400" />
                <span>{CORPORATE.contact.phones[0]}</span>
              </a>
              <a
                href={`mailto:${CORPORATE.contact.primaryEmail}`}
                className="hidden xl:flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
              >
                <Mail className="h-3 w-3 text-blue-400" />
                <span>{CORPORATE.contact.primaryEmail}</span>
              </a>
              <Link
                to="/electronics"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
              >
                <span>Electronics Store</span>
                <ArrowRight className="h-2.5 w-2.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Corporate Header */}
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-slate-800 bg-black/95 shadow-md backdrop-blur-md'
            : 'border-slate-800/80 bg-black'
        }`}
      >
        <div className="container-app flex h-16 sm:h-[4.25rem] items-center justify-between gap-2 sm:gap-3">
          {/* Corporate Brand Logo */}
          <Logo variant="dark" mode="corporate" to="/" />

          {/* Desktop Corporate Navigation — crisp single-line labels across lg/xl/2xl */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-5 2xl:gap-6 whitespace-nowrap">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/businesses" className={navLinkClass}>
              Businesses
            </NavLink>
            <NavLink to="/solutions" className={navLinkClass}>
              Solutions
            </NavLink>
            <NavLink to="/portfolio" className={navLinkClass}>
              Portfolio
            </NavLink>
            <NavLink to="/news" className={navLinkClass}>
              News
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Quick Search Button */}
            <button
              onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/90 hover:bg-slate-800 hover:border-slate-700 px-2.5 text-xs text-slate-300 transition-colors shrink-0"
              title="Search components (Ctrl+K)"
              aria-label="Search components and products"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="hidden 2xl:inline text-slate-300">Search parts...</span>
              <kbd className="hidden xl:inline-flex items-center rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 border border-slate-700">
                ⌘K
              </kbd>
            </button>

            {/* Prominent Store CTA (single-line, never wraps) */}
            <Link
              to="/electronics"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-3 xl:px-4 py-2 text-xs font-bold whitespace-nowrap shadow-sm transition-all shrink-0"
              aria-label="Explore A2 Microtech Electronics Store"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-white shrink-0" />
              <span className="xl:hidden">Store</span>
              <span className="hidden xl:inline">Electronics Store</span>
            </Link>

            {/* Customer / Admin Account Menu */}
            <AccountMenuButton variant="dark" />

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 lg:hidden shrink-0"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4 text-slate-200" />}
            </button>
          </div>
        </div>
      </header>

      {/* Quick Search Modal */}
      <QuickSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-slate-950 border-l border-slate-800 p-6 text-white shadow-2xl flex flex-col overflow-y-auto animate-slide-in-right">
            {/* Drawer Top */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <Logo variant="dark" mode="corporate" to="/" />
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Search Button */}
            <button
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              className="mb-4 flex w-full items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-xs text-slate-200 hover:bg-slate-800"
            >
              <Search className="h-4 w-4 text-slate-400" />
              <span>Search 200+ components...</span>
            </button>

            {/* Division Banner in Drawer */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/50 p-3.5 mb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                  Commercial Division
                </span>
              </div>
              <p className="text-xs font-bold text-white">A2 Microtech Electronics</p>
              <p className="text-[11px] text-slate-300 mt-0.5">200+ components, GSM controllers &amp; Cash on Delivery across India.</p>
              <Link
                to="/electronics"
                onClick={() => setMobileOpen(false)}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 shadow-xs transition-colors"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Visit Electronics Store</span>
              </Link>
            </div>

            {/* Corporate Nav Links */}
            <nav className="flex flex-col gap-1 text-sm font-semibold">
              {[
                { to: '/', label: 'Corporate Home', end: true },
                { to: '/about', label: 'About Us', end: false },
                { to: '/businesses', label: 'Our Businesses', end: false },
                { to: '/solutions', label: 'Products & Solutions', end: false },
                { to: '/portfolio', label: 'Projects / Portfolio', end: false },
                { to: '/news', label: 'News & Updates', end: false },
                { to: '/contact', label: 'Contact Us', end: false },
              ].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 transition-colors ${
                      isActive
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 font-bold'
                        : 'text-slate-200 hover:bg-slate-900 hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Mobile Account / Admin Controls */}
            <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
              {user ? (
                <>
                  <div className="px-2 py-1 text-xs">
                    <p className="font-bold text-white truncate">{profile?.full_name || user.email}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  </div>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="block rounded-xl bg-amber-500/20 border border-amber-400/40 px-3.5 py-2 text-xs font-bold text-amber-300"
                    >
                      Admin Control Panel
                    </Link>
                  )}
                  <Link
                    to="/account"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-900"
                  >
                    My Account &amp; Orders
                  </Link>
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileOpen(false);
                      await signOut();
                    }}
                    className="block w-full text-left rounded-xl px-3.5 py-2 text-xs font-bold text-rose-400 hover:bg-slate-900"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Sign In / Create Account
                </Link>
              )}
            </div>

            {/* Footer in Drawer */}
            <div className="mt-auto border-t border-slate-800 pt-4 text-xs text-slate-400">
              <p className="font-bold text-white">Corporate Technical Center</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Talwade, Pimpri-Chinchwad, Pune - 411062, Maharashtra
              </p>
              <a
                href={`tel:${CORPORATE.contact.phones[0].replace(/\s/g, '')}`}
                className="mt-3 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-2.5 font-bold text-white hover:bg-slate-800"
              >
                <Phone className="h-4 w-4 text-emerald-400" />
                <span>{CORPORATE.contact.phones[0]}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

