import { Link } from 'react-router-dom';
import { ShoppingBag, FileText, Check, ArrowRight } from 'lucide-react';
import type { CommercialProduct, EngineeringSolution } from '@/lib/corporateData';

export function CommercialProductCard({ product }: { product: CommercialProduct }) {
  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:border-emerald-400 hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={product.image}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
            <ShoppingBag className="h-3 w-3" />
            Direct Purchase
          </span>
        </div>
        {product.priceDisplay && (
          <div className="absolute bottom-3 right-3 rounded-lg bg-slate-900/90 backdrop-blur-xs px-2.5 py-1 text-xs font-black text-white font-mono shadow-xs">
            {product.priceDisplay}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
          <span>{product.category}</span>
          <span className="text-emerald-700">{product.division}</span>
        </div>

        <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
          {product.title}
        </h4>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
          {product.description}
        </p>

        {product.keySpecs && (
          <ul className="mt-4 space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3 flex-1">
            {product.keySpecs.slice(0, 3).map((spec) => (
              <li key={spec} className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{spec}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 pt-3 border-t border-slate-100">
          <Link
            to={product.href}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-3 text-xs font-bold shadow-xs transition-colors"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Buy in Electronics Store</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function EngineeringSolutionCard({ solution }: { solution: EngineeringSolution }) {
  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:border-blue-400 hover:shadow-md">
      <div className="relative h-48 w-full overflow-hidden bg-slate-100">
        <img
          src={solution.image}
          alt={solution.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-700/90 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
            <FileText className="h-3 w-3" />
            Inquiry Required
          </span>
        </div>
        <div className="absolute bottom-3 right-3 rounded-lg bg-slate-900/90 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-slate-200 shadow-xs">
          {solution.consultationType}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1.5">
          <span>{solution.category}</span>
          <span className="text-blue-700">{solution.division}</span>
        </div>

        <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-900 transition-colors">
          {solution.title}
        </h4>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
          {solution.description}
        </p>

        {solution.capabilities && (
          <ul className="mt-4 space-y-1.5 text-xs text-slate-700 border-t border-slate-100 pt-3 flex-1">
            {solution.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-1.5">
                <Check className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>
        )}

        {solution.leadTimePlaceholder && (
          <p className="mt-3 text-[11px] text-slate-400 italic">
            Schedule: {solution.leadTimePlaceholder}
          </p>
        )}

        <div className="mt-5 pt-3 border-t border-slate-100">
          <Link
            to={solution.href}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-blue-600 bg-blue-50/50 hover:bg-blue-600 hover:text-white text-blue-800 py-2.5 px-3 text-xs font-bold transition-all"
          >
            <span>Request Technical Inquiry</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
