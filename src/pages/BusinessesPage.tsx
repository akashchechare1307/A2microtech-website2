import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ArrowRight,
  Building,
  Truck,
  CreditCard,
  Headphones,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { CORPORATE, BUSINESS_DIVISIONS } from '@/lib/corporateData';
import { DivisionCard } from '@/components/DivisionCard';
import { buildBreadcrumbSchema } from '@/lib/seo';

export function BusinessesPage() {
  usePageMeta({
    title: `Our Businesses — Business Divisions of ${CORPORATE.name}`,
    description:
      'Discover the business divisions of A2 Microtech (A2Microtech), including A2 Microtech Electronics e-commerce store and applied engineering prototyping.',
    canonicalPath: '/businesses',
    jsonLd: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Our Businesses', path: '/businesses' },
    ]),
  });

  const activeDivisions = BUSINESS_DIVISIONS.filter((d) => d.status === 'Active Division');
  const futureDivisions = BUSINESS_DIVISIONS.filter((d) => d.status !== 'Active Division');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="relative w-full py-14 sm:py-18 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-black dark:via-[#120903] dark:to-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
        <div className="container-app relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-4">
            <Building className="h-3.5 w-3.5" /> Corporate Architecture
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Our Business Divisions
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            A2 Microtech operates as the central corporate entity and engineering hub. Our business divisions are organized to deliver focused, high-standard solutions across commerce, applied engineering, and specialized automation.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="container-app py-16 sm:py-20 space-y-16">
        {/* Active Operating Divisions */}
        <section>
          <div className="max-w-2xl mb-8">
            <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Active Operations
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Active Business Divisions
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              Divisions currently operating, fulfilling customer orders, and delivering verified engineering services.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {activeDivisions.map((division) => (
              <DivisionCard key={division.id} division={division} />
            ))}
          </div>
        </section>

        {/* Deep Dive on A2 Microtech Electronics */}
        <section className="rounded-3xl border border-emerald-300 bg-gradient-to-br from-emerald-50/60 via-white to-emerald-50/30 p-8 sm:p-12 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-bold text-emerald-900">
                <ShoppingBag className="h-3.5 w-3.5" />
                Featured Division Spotlight
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
                A2 Microtech Electronics
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Operating as our official commercial e-commerce storefront, <strong>A2 Microtech Electronics</strong> connects students, hobbyists, engineers, and farmers with over 200+ tested components, microcontrollers, and smart GSM motor controllers.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <CreditCard className="h-5 w-5 text-emerald-600 mb-2" />
                  <p className="text-xs font-bold text-slate-900">Cash on Delivery</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Pay upon delivery across Indian pin codes.</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <Truck className="h-5 w-5 text-blue-600 mb-2" />
                  <p className="text-xs font-bold text-slate-900">Pan-India Courier</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">Fast dispatches from our Pune facility.</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-4">
                  <Headphones className="h-5 w-5 text-amber-600 mb-2" />
                  <p className="text-xs font-bold text-slate-900">Direct Support</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">WhatsApp and telephone guidance.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col items-center justify-center text-center p-6 bg-white rounded-2xl border border-emerald-200 shadow-2xs">
              <div className="h-16 w-16 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 mb-4">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-sm font-bold text-slate-900">Ready to order parts?</p>
              <p className="text-xs text-slate-500 mt-1 mb-5">
                Browse our complete catalog with live prices in Rupees (₹).
              </p>
              <Link
                to="/electronics"
                className="btn-primary w-full !py-3 text-xs font-bold"
              >
                <span>Visit Electronics Store</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Future Scalability Framework */}
        <section>
          <div className="max-w-2xl mb-8">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider block mb-1">
              Future Roadmap
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Future Business Divisions Framework
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
              A2 Microtech’s corporate structure is intentionally modular. Additional specialized divisions can be added systematically without altering the parent foundation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {futureDivisions.map((division) => (
              <DivisionCard key={division.id} division={division} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
