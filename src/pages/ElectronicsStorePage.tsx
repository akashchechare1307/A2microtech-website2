import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  FileSpreadsheet,
  Sparkles,
  Phone,
  Radio,
  MessageCircle,
  GraduationCap,
} from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { GsmImage } from '@/components/GsmImage';
import { BrandMarquee } from '@/components/BrandMarquee';
import {
  COMPANY,
  CATEGORIES,
  CATEGORY_IMAGES,
  HERO_SLIDES,
} from '@/lib/company';
import { GSM } from '@/content/gsmController';
import { GSM_PATH, isGsmProduct } from '@/lib/routes';
import { formatINR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BomModal } from '@/components/BomModal';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';
import { useStoreConfig } from '@/hooks/useStoreConfig';

export function ElectronicsStorePage() {
  usePageMeta({
    title: 'A2 Microtech Electronics — Official Store | 200+ Electronic Components & GSM Controllers',
    description:
      'Shop 200+ tested electronic components, Arduino, ESP32, sensors, motors, relays, and smart GSM motor controllers online with Cash on Delivery across India from A2 Microtech Electronics.',
    canonicalPath: '/electronics',
    keywords:
      'A2 Microtech Electronics, electronic components store India, Arduino Pune, ESP32, GSM motor controller, COD electronics',
    jsonLd: [
      buildFaqSchema(COMPANY.faqs),
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Electronics Store', path: '/electronics' },
      ]),
    ],
  });

  const { products, gsmProduct: gsm, siteConfig } = useStoreConfig();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState<'all' | 'boards' | 'sensors' | 'ics'>('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const filteredProducts = products
    .filter((p) => !isGsmProduct(p))
    .filter((p) => {
      const cat = p.category.toLowerCase();
      if (activeTab === 'boards') return cat.includes('board') || cat.includes('arduino') || cat.includes('raspberry');
      if (activeTab === 'sensors') return cat.includes('sensor') || cat.includes('display');
      if (activeTab === 'ics') return cat.includes('ic') || cat.includes('transistor') || cat.includes('diode');
      return true;
    })
    .slice(0, 8);

  const inStock = !!gsm && gsm.stock > 0;
  const slide = HERO_SLIDES[activeSlide];

  return (
    <div className="bg-slate-50 text-slate-900">
      {siteConfig.storeBanner.enabled && (
        <div className="bg-amber-400 text-slate-950 border-b border-amber-500 py-2 px-4">
          <div className="container-app flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-center">
            <span>{siteConfig.storeBanner.text}</span>
            {siteConfig.storeBanner.ctaLabel && (
              <Link
                to={siteConfig.storeBanner.ctaLink || '/products'}
                className="rounded-lg bg-slate-950 text-white px-2.5 py-0.5 text-[11px] font-bold hover:bg-slate-800 transition-colors"
              >
                {siteConfig.storeBanner.ctaLabel} →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ── 1. COMPACT STORE HERO (LIGHT ENGINEERING & ROYAL BLUE THEME) ── */}
      <section
        className="relative bg-gradient-to-b from-blue-50/80 via-white to-slate-50 text-slate-900 border-b border-slate-200 overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="container-app py-8 sm:py-11">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7" key={activeSlide}>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-[11px] font-mono font-bold text-blue-700 mb-3">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>{slide.badge}</span>
              </div>

              <h1 className="font-heading text-2xl sm:text-4xl lg:text-[2.65rem] font-black text-slate-900 leading-[1.12] tracking-tight">
                {slide.title}
              </h1>

              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                {slide.subtitle}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  to={slide.ctaPrimary.href}
                  className="btn-tech-primary !px-6 !py-3 !text-xs sm:!text-sm"
                >
                  {slide.ctaPrimary.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setBomModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:border-blue-400 hover:bg-blue-50 px-5 py-3 text-xs sm:text-sm font-bold text-slate-800 shadow-xs transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4 text-amber-600" />
                  <span>Upload Parts / BOM List</span>
                </button>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-200 text-xs">
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>200+ Tested Parts</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <CreditCard className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Cash on Delivery</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <Truck className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Pan-India Dispatch</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                  <Phone className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>{COMPANY.phones[0]}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5" key={`img-${activeSlide}`}>
              <div className="mx-auto max-w-md lg:max-w-none rounded-2xl border border-slate-200 bg-white p-2.5 shadow-lg">
                <img
                  src={slide.bgImage}
                  alt={slide.title}
                  className="aspect-[16/10] w-full object-cover rounded-xl bg-slate-100"
                />
                <div className="mt-2.5 flex items-center justify-between px-1 text-[11px]">
                  <span className="font-bold text-slate-700">
                    A2 Microtech Electronics · Pune
                  </span>
                  <div className="flex items-center gap-1.5">
                    {HERO_SLIDES.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Slide ${idx + 1}`}
                        className={`h-2 rounded-full transition-all duration-300 ${
                          activeSlide === idx
                            ? 'w-6 bg-blue-600'
                            : 'w-2 bg-slate-300 hover:bg-slate-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2. ROBU-STYLE RUNNING PARTNER BRAND LOGOS ── */}
      <BrandMarquee />

      {/* ── 3. COMPACT SHOP BY CATEGORY ── */}
      <section className="py-9 container-app">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <span className="text-blue-700 font-bold text-[11px] uppercase tracking-wider block">
              Shop by Category
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Electronic Components &amp; Accessories
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-800 shrink-0"
          >
            <span>Browse All</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/products?category=${encodeURIComponent(cat)}`}
              className="group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs hover:border-blue-500 hover:shadow-md transition-all duration-200 flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <img
                  src={CATEGORY_IMAGES[cat]}
                  alt={cat}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
                <h3 className="absolute bottom-2 left-2.5 right-2.5 text-xs font-bold text-white leading-tight">
                  {cat}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── 4. POPULAR HARDWARE (IN STOCK) ── */}
      <section className="py-9 bg-white border-y border-slate-200">
        <div className="container-app">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-blue-700 font-bold text-[11px] uppercase tracking-wider block">
                Featured Catalog
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Popular Hardware (In Stock)
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all' as const, label: 'All Items' },
                { id: 'boards' as const, label: 'Development Boards' },
                { id: 'sensors' as const, label: 'Sensors' },
                { id: 'ics' as const, label: 'ICs & Modules' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          <div className="mt-7 text-center">
            <Link to="/products" className="btn-secondary !px-7 !py-2.5">
              View Complete 200+ Product Catalog
              <ArrowRight className="h-4 w-4 text-blue-600" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── 5. COMPACT SOLUTIONS STRIP: GSM CONTROLLER + CUSTOM PROJECT SUPPORT ── */}
      <section className="py-9 container-app">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* GSM Motor Controller Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row gap-5 items-center">
            <div className="w-full sm:w-44 shrink-0 rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center justify-center">
              <GsmImage src={gsm?.image} className="aspect-square w-36 object-contain" />
            </div>
            <div className="flex-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-800">
                <Radio className="h-3 w-3 text-blue-600" /> Flagship Controller
              </span>
              <h3 className="mt-2 text-lg font-black text-slate-900 leading-snug">
                {GSM.name}
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
                {GSM.intro}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                {gsm && (
                  <span className="text-lg font-black font-mono text-slate-950 mr-1">
                    {formatINR(Number(gsm.price))}
                  </span>
                )}
                <Link to={GSM_PATH} className="btn-primary !py-2 !px-4 !text-xs">
                  View Details <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                {gsm && inStock && (
                  <button
                    onClick={() => addToCart(gsm, 1)}
                    className="btn-secondary !py-2 !px-4 !text-xs"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Custom Project & BOM Support Card */}
          <div className="rounded-3xl border border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-slate-50 text-slate-900 p-6 shadow-xs flex flex-col justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                <GraduationCap className="h-3.5 w-3.5" /> Engineering &amp; College Projects
              </span>
              <h3 className="mt-2.5 text-lg sm:text-xl font-black text-slate-900">
                Need Custom Components, PCB or BOM Fulfillment?
              </h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Send your complete college or industrial Bill of Materials and get all boards, sensors, and accessories packed together with direct Pune engineering support.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setBomModalOpen(true)}
                className="btn-tech-primary !py-2.5 !px-4 !text-xs"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Upload Parts List</span>
              </button>
              <Link
                to="/request/project/idea"
                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 shadow-xs transition-colors"
              >
                Custom Project Inquiry
              </Link>
              <a
                href={`https://wa.me/${COMPANY.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-900 ml-auto"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Lab</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <BomModal isOpen={bomModalOpen} onClose={() => setBomModalOpen(false)} />
    </div>
  );
}
