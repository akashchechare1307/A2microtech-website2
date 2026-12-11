import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ArrowRight } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import {
  CORPORATE,
  COMMERCIAL_PRODUCTS,
  ENGINEERING_SOLUTIONS,
} from '@/lib/corporateData';
import { CommercialProductCard, EngineeringSolutionCard } from '@/components/SolutionCard';
import { buildBreadcrumbSchema } from '@/lib/seo';

export function SolutionsPage() {
  usePageMeta({
    title: `Products & Solutions — ${CORPORATE.name}`,
    description:
      'Explore commercial electronic hardware available for direct purchase from A2 Microtech Electronics and custom engineering solutions requiring technical inquiry.',
    canonicalPath: '/solutions',
    jsonLd: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Products & Solutions', path: '/solutions' },
    ]),
  });

  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'solutions'>('all');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="relative w-full py-14 sm:py-18 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-black dark:via-[#120903] dark:to-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
        <div className="container-app relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-4">
            <Cpu className="h-3.5 w-3.5" /> Capabilities & Catalog
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Products & Solutions
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            A2 Microtech offers both off-the-shelf electronic products available for immediate online purchase through our electronics division, as well as specialized engineering services requiring technical consultation.
          </p>

          {/* Filter Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'all'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-orange-50'
              }`}
            >
              All Offerings
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'products'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-orange-50'
              }`}
            >
              Commercial Products (Direct Purchase)
            </button>
            <button
              onClick={() => setActiveTab('solutions')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeTab === 'solutions'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-orange-50'
              }`}
            >
              Engineering Solutions (Inquiry Required)
            </button>
          </div>
        </div>
      </section>

      {/* Main Body */}
      <div className="container-app py-16 sm:py-20 space-y-16">
        {/* Commercial Products */}
        {(activeTab === 'all' || activeTab === 'products') && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
                  E-Commerce Catalog · A2 Microtech Electronics
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Products Available for Direct Purchase
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Shipped directly to your doorstep with Cash on Delivery across India.
                </p>
              </div>

              <Link
                to="/electronics"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline shrink-0"
              >
                <span>Visit Store for all 200+ components</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {COMMERCIAL_PRODUCTS.map((prod) => (
                <CommercialProductCard key={prod.id} product={prod} />
              ))}
            </div>
          </section>
        )}

        {/* Engineering Solutions */}
        {(activeTab === 'all' || activeTab === 'solutions') && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
                  Advisory & Prototyping · Engineering Division
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Engineering Solutions Requiring Inquiry
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Custom hardware integrations, starter schematics review, and institutional BOM fulfillment.
                </p>
              </div>

              <Link
                to="/contact?inquiry=custom-engineering"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline shrink-0"
              >
                <span>Submit engineering inquiry</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ENGINEERING_SOLUTIONS.map((sol) => (
                <EngineeringSolutionCard key={sol.id} solution={sol} />
              ))}
            </div>
          </section>
        )}

        {/* Technical Process Workflow */}
        <section className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-2xs">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
              How We Work
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900">
              Our Technical Consultation Process
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              From requirement definition to verified component delivery.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-2xl font-black text-blue-700 font-mono">01</span>
              <h4 className="text-sm font-bold text-slate-900 mt-2">Inquiry Submission</h4>
              <p className="text-xs text-slate-500 mt-1">Submit your motor starter or circuit requirement via web or WhatsApp.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-2xl font-black text-blue-700 font-mono">02</span>
              <h4 className="text-sm font-bold text-slate-900 mt-2">Schematic Review</h4>
              <p className="text-xs text-slate-500 mt-1">Our Pune engineering team verifies compatibility, voltages, and pinouts.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-2xl font-black text-blue-700 font-mono">03</span>
              <h4 className="text-sm font-bold text-slate-900 mt-2">Testing & Sourcing</h4>
              <p className="text-xs text-slate-500 mt-1">Hardware components are selected and verified against quality standards.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-2xl font-black text-blue-700 font-mono">04</span>
              <h4 className="text-sm font-bold text-slate-900 mt-2">Fulfillment & Support</h4>
              <p className="text-xs text-slate-500 mt-1">Dispatched safely with COD options and ongoing technical guidance.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
