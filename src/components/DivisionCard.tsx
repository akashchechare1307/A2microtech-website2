import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Cpu, Layers, CheckCircle2 } from 'lucide-react';
import type { BusinessDivision } from '@/lib/corporateData';

export function DivisionCard({ division }: { division: BusinessDivision }) {
  const isOperating = division.status === 'Active Division';

  return (
    <div className="group relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm transition-all duration-300 hover:border-blue-400 hover:shadow-lg">
      {/* Top Meta Bar */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isOperating
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-slate-100 text-slate-700 border border-slate-200'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOperating ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            {division.status}
          </span>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1.5">
            {division.badge}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 text-slate-800 group-hover:scale-105 group-hover:bg-blue-50 group-hover:text-blue-700 transition-all">
          {division.iconName === 'shopping-bag' && <ShoppingBag className="h-6 w-6" />}
          {division.iconName === 'cpu' && <Cpu className="h-6 w-6" />}
          {division.iconName === 'layers' && <Layers className="h-6 w-6" />}
        </div>
      </div>

      {/* Division Name & Description */}
      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-900 transition-colors">
        {division.name}
      </h3>
      <p className="mt-3 text-sm text-slate-600 leading-relaxed">
        {division.description}
      </p>

      {/* Capabilities List */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Key Capabilities & Offerings
        </p>
        <ul className="space-y-2 text-xs sm:text-[13px] text-slate-700">
          {division.capabilities.map((cap) => (
            <li key={cap} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Division Metrics */}
      {division.metrics && division.metrics.length > 0 && (
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-2.5 rounded-xl bg-slate-50 border border-slate-100 p-3 text-center">
          {division.metrics.map((m) => (
            <div key={m.label} className="p-1">
              <p className="text-xs sm:text-sm font-black text-slate-900 font-mono">{m.value}</p>
              <p className="text-[10px] text-slate-500 font-medium">{m.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* CTA Button */}
      <div className="mt-7 pt-4 border-t border-slate-100">
        <Link
          to={division.href}
          className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 px-4 text-sm font-bold transition-all ${
            isOperating
              ? 'bg-slate-900 text-white hover:bg-emerald-700 shadow-sm'
              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          <span>{division.ctaText}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
