import { Link } from 'react-router-dom';
import { Home, ShoppingBag, Search } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found (404) | A2 Microtech',
    description: 'The requested page could not be found on A2 Microtech corporate portal or store.',
    noindex: true,
  });

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 py-16 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 text-blue-700 text-3xl font-black font-mono">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The page you are looking for does not exist or may have moved. You can return to our corporate portal or explore our electronics store.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 text-xs font-bold transition-colors"
          >
            <Home className="h-4 w-4" />
            <span>Corporate Home</span>
          </Link>

          <Link
            to="/electronics"
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-xs font-bold transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Electronics Store</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <Link
            to="/products"
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1.5"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search all 200+ electronic products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
