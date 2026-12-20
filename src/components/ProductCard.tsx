import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye, Check } from 'lucide-react';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/format';
import { productPath } from '@/lib/routes';
import { WishlistButton } from '@/components/WishlistButton';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inStock = product.stock > 0;
  const discount = product.old_price
    ? Math.round(
        ((Number(product.old_price) - Number(product.price)) /
          Number(product.old_price)) *
          100,
      )
    : 0;

  const handleAdd = () => {
    if (!inStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="group relative flex flex-col rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:border-orange-500/80 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden text-left">
      {/* Top badges */}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1 pointer-events-none">
        {inStock ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50/95 border border-emerald-200/80 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 shadow-2xs backdrop-blur-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            In Stock
          </span>
        ) : (
          <span className="inline-flex items-center rounded-md bg-slate-100/95 border border-slate-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 shadow-2xs backdrop-blur-xs">
            Out of stock
          </span>
        )}

        {discount > 0 && (
          <span className="inline-flex items-center rounded-md bg-rose-600 px-1.5 py-0.5 text-[9px] font-black text-white uppercase shadow-2xs">
            Save {discount}%
          </span>
        )}
      </div>

      {/* Image Container with subtle zoom */}
      <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-b from-slate-50/70 to-white dark:from-slate-800/40 dark:to-slate-900 p-3 sm:p-5 flex items-center justify-center border-b border-slate-100 dark:border-slate-800">
        <Link to={productPath(product)} className="w-full h-full flex items-center justify-center">
          <img
            src={product.image || '/categories/ics.jpg'}
            alt={product.name}
            width={320}
            height={320}
            decoding="async"
            className="max-h-full max-w-full object-contain transition-transform duration-300 ease-out group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallback) {
                target.dataset.fallback = 'true';
                target.src = '/categories/ics.jpg';
              }
            }}
          />
        </Link>

        {/* Hover Action Floating Pill */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
          <WishlistButton productId={product.id} name={product.name} />
          <Link
            to={productPath(product)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-md text-slate-700 hover:text-orange-600 hover:bg-orange-50 transition-colors"
            aria-label="View specifications"
          >
            <Eye className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {/* Category & Brand info */}
        <div className="flex items-center justify-between gap-1.5 mb-1">
          <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/60 px-1.5 sm:px-2 py-0.5 rounded border border-orange-200/70 dark:border-orange-800/60 truncate max-w-full">
            {product.category}
          </span>
          {product.brand && (
            <span className="hidden sm:inline text-[10px] font-mono text-slate-400 truncate max-w-[100px]">
              {product.brand}
            </span>
          )}
        </div>

        {/* Product Title */}
        <Link to={productPath(product)} className="block">
          <h3 className="line-clamp-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors duration-200 leading-snug">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1 hidden sm:line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Price */}
        <div className="mt-auto pt-2.5 sm:pt-3 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between gap-1">
          <div className="flex items-baseline gap-1 flex-wrap">
            <span className="text-sm sm:text-lg font-black text-slate-950 dark:text-white font-mono">
              {formatINR(Number(product.price))}
            </span>
            {product.old_price && (
              <span className="text-[10px] sm:text-xs text-slate-400 line-through font-mono">
                {formatINR(Number(product.old_price))}
              </span>
            )}
          </div>

          <span className="hidden sm:inline-block text-[10px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200/70 dark:border-emerald-800/60">
            {inStock ? 'Ready to Ship' : 'Unavailable'}
          </span>
        </div>

        {/* Action Button */}
        <button
          onClick={handleAdd}
          disabled={!inStock}
          className={`mt-2.5 sm:mt-3 flex w-full items-center justify-center gap-1.5 sm:gap-2 rounded-xl px-2.5 sm:px-3.5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-white shadow-2xs transition-all duration-200 ${
            justAdded
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-900 dark:bg-orange-600 hover:bg-orange-600 dark:hover:bg-orange-500 active:scale-[0.98]'
          } disabled:cursor-not-allowed disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Added to Cart!</span>
            </>
          ) : (
            <>
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>{inStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

