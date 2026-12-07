import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  X,
  ArrowRight,
  ShoppingCart,
  Radio,
} from 'lucide-react';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { productPath, GSM_PATH } from '@/lib/routes';
import { formatINR } from '@/lib/format';
import { useCart } from '@/context/CartContext';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickSearchModal({ isOpen, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const { products: allProducts } = useStoreConfig();

  // Filter products based on search query
  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allProducts.slice(0, 6); // Default popular recommendations

    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [allProducts, query]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      document.body.style.overflow = 'hidden';
      setSelectedIndex(0);
    } else {
      document.body.style.overflow = '';
      setQuery('');
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredProducts.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filteredProducts.length) % Math.max(1, filteredProducts.length));
      } else if (e.key === 'Enter' && filteredProducts[selectedIndex]) {
        e.preventDefault();
        navigate(productPath(filteredProducts[selectedIndex]));
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredProducts, selectedIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search components and products"
        className="relative w-full max-w-2xl rounded-2xl border border-slate-700/60 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden animate-scale-in"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5 bg-slate-950/50">
          <Search className="h-5 w-5 text-emerald-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search 200+ components, Arduino, sensors, GSM controller, or SKU..."
            className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-slate-400 outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="rounded p-1 text-slate-400 hover:text-white"
              aria-label="Clear search input"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-mono text-slate-400 hover:text-white hover:bg-slate-700"
          >
            ESC
          </button>
        </div>

        {/* Featured Flagship Quick Jump if query matches GSM or empty */}
        {(!query || query.toLowerCase().includes('gsm') || query.toLowerCase().includes('motor') || query.toLowerCase().includes('controller') || query.toLowerCase().includes('pump')) && (
          <div className="border-b border-slate-800 bg-emerald-950/30 p-3 px-4">
            <Link
              to={GSM_PATH}
              onClick={onClose}
              className="flex items-center justify-between group rounded-xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/30 p-3 hover:border-emerald-500/60 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                  <Radio className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white group-hover:text-emerald-400 transition-colors">
                      A2 Microtech GSM Smart Motor Controller
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.2 text-[9px] font-mono font-bold text-emerald-300 border border-emerald-500/40">
                      FLAGSHIP
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Switch 3-phase agricultural water pumps ON/OFF via mobile call &amp; SMS
                  </p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0" />
            </Link>
          </div>
        )}

        {/* Results List */}
        <div className="max-h-[60vh] overflow-y-auto p-2 custom-scrollbar">
          <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>{query ? `Matching Components (${filteredProducts.length})` : 'Popular Components'}</span>
            <span className="text-[10px] text-slate-400 font-normal">Use ↑ ↓ arrows to navigate</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              <p>No components found matching &ldquo;<span className="text-white font-medium">{query}</span>&rdquo;</p>
              <p className="text-xs text-slate-400 mt-1">Try searching for generic terms like &ldquo;LED&rdquo;, &ldquo;Arduino&rdquo;, &ldquo;Sensor&rdquo;, or &ldquo;Capacitor&rdquo;.</p>
              <Link
                to="/products"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-emerald-400 hover:underline"
              >
                <span>View entire catalog in store</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredProducts.map((p, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <div
                    key={p.id}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`flex items-center justify-between rounded-xl p-2.5 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800/90 border border-emerald-500/40 text-white'
                        : 'hover:bg-slate-800/50 text-slate-200 border border-transparent'
                    }`}
                  >
                    <Link
                      to={productPath(p)}
                      onClick={onClose}
                      className="flex items-center gap-3 flex-1 min-w-0 pr-3"
                    >
                      <div className="h-11 w-11 rounded-lg bg-white p-1 flex items-center justify-center shrink-0 overflow-hidden border border-slate-700/60">
                        <img
                          src={p.image || '/products/gsm-motor-controller.jpg'}
                          alt={p.name}
                          className="h-full w-full object-contain"
                          loading="lazy"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-xs sm:text-sm font-semibold truncate text-white">
                            {p.name}
                          </p>
                          <span className="rounded bg-slate-700/60 px-1.5 py-0.2 text-[10px] text-slate-300 font-mono">
                            {p.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {p.sku ? `SKU: ${p.sku} · ` : ''}
                          {p.description || 'Verified electronic component'}
                        </p>
                      </div>
                    </Link>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <p className="text-xs sm:text-sm font-bold font-mono text-emerald-400">
                          {formatINR(Number(p.price))}
                        </p>
                        {p.old_price && (
                          <p className="text-[10px] text-slate-400 line-through font-mono">
                            {formatINR(Number(p.old_price))}
                          </p>
                        )}
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          addToCart(p, 1);
                        }}
                        disabled={p.stock <= 0}
                        title="Add to cart"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label={`Add ${p.name} to cart`}
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="flex flex-wrap items-center justify-between border-t border-slate-800 bg-slate-950 px-4 py-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">↵</span>
              <span>to select</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">↑↓</span>
              <span>to navigate</span>
            </span>
            <span className="flex items-center gap-1">
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-300">esc</span>
              <span>to close</span>
            </span>
          </div>

          <Link
            to="/products"
            onClick={onClose}
            className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Browse all components</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
