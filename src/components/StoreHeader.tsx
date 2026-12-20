import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  Search,
  ShoppingCart,
  Menu,
  X,
  Phone,
  Heart,
  FileSpreadsheet,
  ChevronDown,
  Cpu,
  MessageCircle,
  Radio,
  ArrowLeft,
  Building,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { GSM_PATH } from '@/lib/routes';
import { Logo } from './Logo';
import { COMPANY, CATEGORIES } from '@/lib/company';
import { BomModal } from './BomModal';
import { QuickSearchModal } from './QuickSearchModal';
import { AccountMenuButton } from './AccountMenuButton';
import { ThemeToggleButton } from './ThemeToggleButton';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/hooks/useAuth';

export function StoreHeader() {
  const { theme } = useTheme();
  const { user, profile, isAdmin, signOut } = useAuth();
  const { cartCount, openCart } = useCart();
  const { ids: wishIds } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [bomModalOpen, setBomModalOpen] = useState(false);
  const [catDropdownOpen, setCatDropdownOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileOpen(false);
    } else {
      setSearchModalOpen(true);
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs lg:text-[13px] font-bold tracking-tight transition-colors py-1 ${
      isActive
        ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-600 dark:border-orange-400'
        : 'text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400'
    }`;

  return (
    <>
      {/* Top Corporate Heritage & Return Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#020617] text-slate-700 dark:text-slate-300 text-xs py-1.5 transition-colors">
        <div className="container-app flex items-center justify-between gap-2 whitespace-nowrap">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 hover:text-orange-600 dark:hover:text-white font-semibold transition-colors group shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform text-orange-600 dark:text-orange-400" />
              <span className="sm:hidden">Corporate</span>
              <span className="hidden sm:inline">Return to A2 Microtech Corporate</span>
            </Link>
            <span className="hidden md:inline text-slate-300 dark:text-slate-700">|</span>
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-orange-600 dark:bg-orange-400 shrink-0" />
              Official E-Commerce Division
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs shrink-0">
            <a
              href={`https://wa.me/${COMPANY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 text-orange-700 dark:text-orange-400 hover:text-orange-800 dark:hover:text-orange-300 font-semibold"
            >
              <MessageCircle className="h-3 w-3" />
              <span>WhatsApp Support</span>
            </a>
            <a
              href={`tel:${COMPANY.phones[0]}`}
              className="flex items-center gap-1 text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-white font-semibold"
            >
              <Phone className="h-3 w-3 text-orange-600 dark:text-orange-400" />
              <span>{COMPANY.phones[0]}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main E-Commerce Header */}
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          scrolled
            ? 'border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 shadow-sm backdrop-blur-md'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950'
        }`}
      >
        <div className="container-app flex h-14 sm:h-[4.25rem] items-center justify-between gap-2 sm:gap-3">
          {/* Logo with Division Badge */}
          <Logo variant={theme} mode="electronics" to="/electronics" />

          {/* Interactive Live Search Trigger Bar (Desktop md+) */}
          <div className="hidden md:flex flex-1 min-w-0 max-w-md lg:max-w-lg items-center mx-1 sm:mx-2">
            <button
              type="button"
              onClick={() => setSearchModalOpen(true)}
              className="group relative flex w-full min-w-0 items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 hover:bg-white dark:hover:bg-slate-800 hover:border-orange-500/80 py-2.5 pl-10 pr-3 text-xs lg:text-sm text-slate-400 transition-all shadow-2xs hover:shadow-xs"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors" />
              <span className="truncate">Search 200+ components, GSM Controller, Arduino, sensors...</span>
              <kbd className="ml-2 hidden xl:inline-flex items-center rounded bg-slate-200/70 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:text-slate-400 shrink-0">
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 whitespace-nowrap">
            {/* Direct WhatsApp Callout */}
            <a
              href={`https://wa.me/${COMPANY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden 2xl:inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 transition-colors shadow-2xs"
            >
              <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              WhatsApp Help
            </a>

            {/* Bulk / Project Inquiry Button */}
            <button
              onClick={() => setBomModalOpen(true)}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 px-3 py-2 text-xs font-bold shadow-xs transition-colors"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>Bulk / BOM</span>
            </button>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="hidden sm:flex relative h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-orange-500 hover:text-orange-600 transition-colors shrink-0"
              aria-label={`Wishlist (${wishIds.length} items)`}
            >
              <Heart className="h-4 w-4" />
              {wishIds.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow">
                  {wishIds.length}
                </span>
              )}
            </Link>

            {/* Dark / Light Theme Switch */}
            <ThemeToggleButton className="h-8 sm:h-10 !px-2 sm:!px-2.5" />

            {/* Amazon/Flipkart-Style Account & Sign In Menu */}
            <AccountMenuButton variant={theme} />

            {/* Cart Button */}
            <button
              onClick={openCart}
              className="relative flex h-8 sm:h-10 items-center gap-1 sm:gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 px-2 sm:px-3.5 text-white transition-colors shadow-sm shrink-0"
              aria-label={`Shopping cart (${cartCount} items)`}
            >
              <ShoppingCart className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline text-xs font-bold">Cart</span>
              <span className="flex h-[18px] min-w-[18px] sm:h-5 sm:min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] sm:text-[11px] font-black text-orange-700">
                {cartCount}
              </span>
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 lg:hidden shrink-0"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Amazon / Flipkart Mobile Row-2 Search Bar (< md screens) */}
        <div className="container-app pb-2.5 md:hidden">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-500 dark:text-slate-400 shadow-2xs active:scale-[0.99] transition-all"
          >
            <Search className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
            <span className="truncate text-left flex-1">
              Search 200+ components, GSM, Arduino...
            </span>
          </button>
        </div>

        {/* Secondary Navigation Strip */}
        <div className="hidden lg:block border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 transition-colors">
          <div className="container-app flex h-11 items-center justify-between gap-4 whitespace-nowrap">
            {/* Nav Links */}
            <nav className="flex items-center gap-4 xl:gap-6 whitespace-nowrap">
              <NavLink to="/electronics" end className={navLinkClass}>
                Store Home
              </NavLink>

              {/* GSM Motor Controller Highlight Link */}
              <NavLink
                to={GSM_PATH}
                className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/70 px-2.5 py-1 text-xs font-bold text-orange-900 dark:text-orange-200 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors"
              >
                <Radio className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <span>GSM Motor Controller</span>
              </NavLink>

              {/* Categories Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setCatDropdownOpen(true)}
                onMouseLeave={() => setCatDropdownOpen(false)}
              >
                <button
                  type="button"
                  className="flex items-center gap-1 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                >
                  <Cpu className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                  Categories
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {catDropdownOpen && (
                  <div className="absolute left-0 top-full w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xl z-50 grid grid-cols-2 gap-2 animate-fadeIn whitespace-normal">
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat}
                        to={`/products?category=${encodeURIComponent(cat)}`}
                        onClick={() => setCatDropdownOpen(false)}
                        className="rounded-xl p-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-orange-700 dark:hover:text-orange-300 transition-colors"
                      >
                        {cat}
                      </Link>
                    ))}
                    <div className="col-span-2 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                      <Link
                        to="/products"
                        onClick={() => setCatDropdownOpen(false)}
                        className="text-orange-600 dark:text-orange-400 font-bold hover:underline"
                      >
                        View All Products →
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <NavLink to="/products" className={navLinkClass}>
                All Products
              </NavLink>
              <NavLink to="/request/project/idea" className={navLinkClass}>
                Custom Project
              </NavLink>
              <NavLink to="/myorders" className={navLinkClass}>
                Track Order
              </NavLink>
            </nav>

            {/* Quick phone call & corporate jump */}
            <div className="flex items-center gap-4 text-xs shrink-0">
              <Link
                to="/"
                className="hidden xl:flex items-center gap-1 text-slate-500 hover:text-slate-900 font-semibold transition-colors"
              >
                <Building className="h-3.5 w-3.5 text-blue-600" />
                <span>Parent: A2 Microtech</span>
              </Link>
              <a
                href={`tel:${COMPANY.phones[0]}`}
                className="flex items-center gap-1.5 font-bold text-slate-700 hover:text-blue-700 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 text-blue-600" />
                <span>{COMPANY.phones[0]}</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 p-5 text-slate-900 dark:text-slate-100 shadow-2xl flex flex-col overflow-y-auto animate-slide-in-right">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4 mb-3">
              <Logo variant={theme} mode="electronics" to="/electronics" />
              <div className="flex items-center gap-1.5">
                <ThemeToggleButton />
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Return to Corporate Banner */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="mb-3 rounded-xl bg-orange-50 dark:bg-orange-950/70 border border-orange-200 dark:border-orange-800 text-orange-900 dark:text-orange-200 p-2.5 flex items-center justify-between text-xs font-bold hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ArrowLeft className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
                Return to A2 Microtech Corporate
              </span>
              <span className="text-[10px] text-orange-700 dark:text-orange-400 font-mono">Main</span>
            </Link>

            {/* Mobile Account / Admin Card */}
            <div className="mb-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3">
              {user ? (
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      Hello, {profile?.full_name || user.email}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Link
                      to="/account"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-orange-600 text-white px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      My Account
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-amber-400 text-slate-950 px-2.5 py-1.5 text-[11px] font-black"
                      >
                        Admin Panel
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setMobileOpen(false);
                        await signOut();
                      }}
                      className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-2.5 py-1.5 text-[11px] font-bold"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-lg bg-orange-600 text-white py-2 text-xs font-bold hover:bg-orange-700"
                >
                  Sign In / Create Account
                </Link>
              )}
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 py-2 pl-9 pr-3 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none"
                />
              </div>
            </form>

            {/* GSM Controller Banner */}
            <Link
              to={GSM_PATH}
              onClick={() => setMobileOpen(false)}
              className="mb-3 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 p-3 flex items-center gap-3 text-orange-950 dark:text-orange-100"
            >
              <Radio className="h-5 w-5 text-orange-600 dark:text-orange-400 shrink-0" />
              <div>
                <p className="text-xs font-bold">GSM Motor Controller</p>
                <p className="text-[10px] text-orange-700 dark:text-orange-300">Remote water pump control via mobile</p>
              </div>
            </Link>

            {/* Project / Bulk Order Button */}
            <button
              onClick={() => {
                setMobileOpen(false);
                setBomModalOpen(true);
              }}
              className="rounded-xl bg-amber-500 text-slate-950 font-bold p-2.5 text-xs flex items-center justify-center gap-2 mb-4"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Send Project / Parts List
            </button>

            {/* Main Links */}
            <nav className="flex flex-col gap-1 text-xs font-bold">
              <NavLink
                to="/electronics"
                end
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900"
              >
                Store Home
              </NavLink>
              <NavLink
                to="/products"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900"
              >
                All Products (200+)
              </NavLink>
              <NavLink
                to="/request/project/idea"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-orange-700 dark:text-orange-300 font-bold hover:bg-orange-50 dark:hover:bg-slate-900 flex items-center gap-2"
              >
                <span>💡</span> Submit Project Idea
              </NavLink>
              <NavLink
                to="/myorders"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900 flex items-center gap-2"
              >
                <span>📦</span> Track Order / My Orders
              </NavLink>
              <NavLink
                to="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900 flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Heart className="h-3.5 w-3.5 text-rose-500" /> Saved Wishlist
                </span>
                {wishIds.length > 0 && (
                  <span className="rounded-full bg-rose-100 dark:bg-rose-950 px-2 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300">
                    {wishIds.length}
                  </span>
                )}
              </NavLink>
              <NavLink
                to="/about"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900"
              >
                About A2 Microtech
              </NavLink>
              <NavLink
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-slate-700 dark:text-slate-200 hover:bg-orange-50 dark:hover:bg-slate-900"
              >
                Contact &amp; Support
              </NavLink>
            </nav>

            {/* Categories */}
            <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-4">
              <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Categories
              </p>
              <div className="grid grid-cols-1 gap-1 text-xs text-slate-600 dark:text-slate-300">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat}
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-2.5 py-1.5 hover:bg-orange-50 dark:hover:bg-slate-900 hover:text-orange-700 dark:hover:text-orange-400"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
            </div>

            {/* Mobile Call Support */}
            <div className="mt-auto border-t border-slate-100 dark:border-slate-800 pt-4">
              <a
                href={`tel:${COMPANY.phones[0]}`}
                className="flex items-center gap-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800 p-3 text-xs font-bold text-orange-800 dark:text-orange-200"
              >
                <Phone className="h-4 w-4 text-orange-600 dark:text-orange-400" />
                <span>Call Hotline: {COMPANY.phones[0]}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <BomModal isOpen={bomModalOpen} onClose={() => setBomModalOpen(false)} />
      <QuickSearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
    </>
  );
}

