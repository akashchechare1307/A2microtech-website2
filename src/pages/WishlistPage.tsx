import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import { useWishlist } from '@/context/WishlistContext';
import { ProductCard } from '@/components/ProductCard';
import { usePageMeta } from '@/hooks/usePageMeta';

export function WishlistPage() {
  usePageMeta({
    title: 'Wishlist | A2 Microtech',
    description: 'Saved items in your A2 Microtech Electronics browser wishlist.',
    canonicalPath: '/wishlist',
    noindex: true,
  });
  const { ids } = useWishlist();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    (async () => {
      if (ids.length === 0) { setProducts([]); setLoading(false); return; }
      const { data, error: err } = await supabase.from('products').select('*').in('id', ids);
      setError(!!err);
      setProducts((data as Product[]) || []);
      setLoading(false);
    })();
  }, [ids]);

  return (
    <div className="container-app min-h-[60vh] py-10">
      <h1 className="text-2xl font-bold text-slate-900">Your wishlist</h1>
      <p className="mt-1 text-sm text-slate-600">Saved in this browser only.</p>
      <div className="mt-6">
        {loading ? <div className="h-40 animate-pulse rounded-2xl bg-slate-200" />
        : error ? <p role="alert" className="text-sm text-red-700">Could not load your wishlist. Please try again.</p>
        : products.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white py-16 text-center">
            <Heart className="h-10 w-10 text-slate-300" aria-hidden="true" />
            <p className="mt-3 font-semibold text-slate-900">Nothing saved yet</p>
            <Link to="/products" className="btn-primary mt-4">Browse products</Link>
          </div>
        ) : <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
      </div>
    </div>
  );
}
