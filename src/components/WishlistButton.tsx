import { Heart } from 'lucide-react';
import { useWishlist } from '@/context/WishlistContext';

export function WishlistButton({ productId, name, className = '' }: { productId: number; name: string; className?: string }) {
  const { has, toggle } = useWishlist();
  const active = has(productId);
  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
      className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white shadow-md transition-colors hover:bg-rose-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-rose-500 text-rose-500' : 'text-slate-700'}`} aria-hidden="true" />
    </button>
  );
}
