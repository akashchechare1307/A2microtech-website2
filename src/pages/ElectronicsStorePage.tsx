import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BatteryCharging,
  Cable,
  ChevronLeft,
  ChevronRight,
  Cog,
  Cpu,
  CreditCard,
  FileSpreadsheet,
  Gauge,
  GraduationCap,
  Layers,
  LayoutGrid,
  Lightbulb,
  Menu,
  MessageCircle,
  Monitor,
  Phone,
  Radio,
  ShieldCheck,
  Sliders,
  Sparkles,
  Truck,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { BrandMarquee } from '@/components/BrandMarquee';
import { ThemeToggleButton } from '@/components/ThemeToggleButton';
import { BomModal } from '@/components/BomModal';
import { useTheme } from '@/hooks/useTheme';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { CATEGORIES, COMPANY, HERO_SLIDES } from '@/lib/company';
import { matchesCategoryFilter } from '@/lib/products';
import { GSM_PATH, isGsmProduct } from '@/lib/routes';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';

const CATEGORY_ICONS: Record<string, typeof Cpu> = {
  'Development Boards': Cpu,
  'Sensors & Modules': Gauge,
  Motors: Cog,
  LEDs: Lightbulb,
  Resistors: Sliders,
  Displays: Monitor,
  'IOT & Wireless': Wifi,
  ICs: Layers,
  Transistors: Activity,
  Diodes: Zap,
  'Wires & Cables': Cable,
  'Battery & Power': BatteryCharging,
  'Tools & Accessories': Wrench,
};

export function ElectronicsStorePage() {
  usePageMeta({
    title: 'A2 Microtech Electronics — Official Store | 345+ Electronic Components & GSM Controllers',
    description:
      'Shop 345+ tested electronic components, Arduino, ESP32, Raspberry Pi, sensors, motors, relays, and smart GSM motor controllers online with Cash on Delivery across India from A2 Microtech Electronics.',
    canonicalPath: '/electronics',
    keywords:
      'A2 Microtech Electronics, electronic components store India, buy Arduino India, ESP32 price India, Raspberry Pi India, GSM motor controller, COD electronics',
    jsonLd: [
      buildFaqSchema(COMPANY.faqs),
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Electronics Store', path: '/electronics' },
      ]),
    ],
  });

  const { theme } = useTheme();
  const { products, siteConfig } = useStoreConfig();
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      counts[cat] = products.filter(
        (product) => !isGsmProduct(product) && matchesCategoryFilter(product.category, cat),
      ).length;
    }
    return counts;
  }, [products]);

  const totalCatalogCount = useMemo(
    () => products.filter((p) => !isGsmProduct(p)).length,
    [products],
  );

  const slide = HERO_SLIDES[activeSlide];

  const renderCategoryLinks = (onSelect?: () => void) => (
    <nav aria-label="Electronics Store Categories" className="p-2.5 space-y-0.5">
      {/* Flagship GSM Product Link */}
      <Link
        to={GSM_PATH}
        onClick={onSelect}
        className="group flex items-center justify-between gap-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 border border-orange-200 dark:border-orange-800/70 px-3 py-2.5 text-xs font-bold text-orange-800 dark:text-orange-200 hover:bg-orange-100 dark:hover:bg-orange-900/60 transition-colors mb-1.5"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Radio className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
          <span className="truncate">GSM Motor Controller</span>
        </span>
        <span className="rounded-md bg-orange-600 px-1.5 py-0.5 text-[9px] font-black uppercase text-white shrink-0">
          Flagship
        </span>
      </Link>

      {/* All 13 Categories */}
      {CATEGORIES.map((cat) => {
        const Icon = CATEGORY_ICONS[cat] || Cpu;
        const count = categoryCounts[cat];

        return (
          <Link
            key={cat}
            to={`/products?category=${encodeURIComponent(cat)}`}
            onClick={onSelect}
            className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-orange-50 dark:hover:bg-slate-800/90 hover:text-orange-700 dark:hover:text-orange-300 transition-colors"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Icon className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500 group-hover:text-orange-600 dark:group-hover:text-orange-400 shrink-0 transition-colors" />
              <span className="truncate">{cat}</span>
            </span>
            <span className="flex items-center gap-1.5 shrink-0">
              {typeof count === 'number' && count > 0 && (
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400 group-hover:bg-orange-100 dark:group-hover:bg-orange-950 group-hover:text-orange-700 dark:group-hover:text-orange-300">
                  {count}
                </span>
              )}
              <ChevronRight className="h-3.5 w-3.5 text-slate-300 dark:text-slate-600 group-hover:text-orange-600 dark:group-hover:text-orange-400 group-hover:translate-x-0.5 transition-all" />
            </span>
          </Link>
        );
      })}

      {/* Sidebar Footer Actions */}
      <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 px-0.5 pb-0.5">
        <Link
          to="/products"
          onClick={onSelect}
          className="flex w-full items-center justify-between rounded-xl bg-orange-600 hover:bg-orange-700 px-3 py-2 text-xs font-bold text-white shadow-2xs transition-colors"
        >
          <span>Browse All Components</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={() => {
            onSelect?.();
            setBomModalOpen(true);
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-orange-50 dark:hover:bg-slate-800 hover:border-orange-300 px-3 py-2 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition-colors"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
          <span>Upload Parts / BOM List</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors duration-200">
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

      {/* ── MAIN STORE WORKSPACE: PERMANENT LEFT SIDEBAR + STORE CANVAS ── */}
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-6 lg:px-8 py-5 sm:py-7">
        <div className="grid grid-cols-1 sm:grid-cols-[224px_minmax(0,1fr)] md:grid-cols-[252px_minmax(0,1fr)] lg:grid-cols-[276px_minmax(0,1fr)] gap-5 lg:gap-6 items-start">
          {/* ── PERMANENT LEFT SIDE MENU CATEGORY PANEL (sm+ / Laptop / Desktop) ── */}
          <aside className="hidden sm:block sm:sticky sm:top-24 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-orange-50/70 dark:bg-slate-950/80 px-4 py-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600 text-white shrink-0 shadow-2xs">
                  <LayoutGrid className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white truncate">
                    Categories
                  </h2>
                  <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                    {CATEGORIES.length} Groups · {totalCatalogCount || '335+'} Items
                  </p>
                </div>
              </div>
            </div>

            <div className="max-h-[calc(100vh-11rem)] overflow-y-auto custom-scrollbar">
              {renderCategoryLinks()}
            </div>
          </aside>

          {/* ── RIGHT MAIN CANVAS (NO INLINE COMPONENT CARDS) ── */}
          <div className="min-w-0 w-full space-y-5 sm:space-y-6">
            {/* Compact Store Toolbar with Left Drawer Trigger (mobile) & Dark/Light Theme Switcher */}
            <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 sm:px-4 sm:py-3 shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setLeftDrawerOpen(true)}
                  className="sm:hidden inline-flex items-center gap-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 px-3 py-1.5 text-xs font-bold text-white shadow-2xs shrink-0"
                  aria-label="Open category sidebar"
                >
                  <Menu className="h-4 w-4" />
                  <span>Categories</span>
                </button>
                <span className="hidden sm:inline-flex h-2.5 w-2.5 rounded-full bg-orange-500 shrink-0 animate-pulse" />
                <p className="hidden sm:block text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                  A2 Microtech Electronics · Official Component Store
                </p>
              </div>

              <div className="flex items-center gap-2 ml-auto shrink-0">
                <ThemeToggleButton className="!px-2.5 sm:!px-3" />
                <Link
                  to="/products"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 px-3 sm:px-3.5 py-2 text-xs font-bold text-white shadow-2xs transition-colors whitespace-nowrap"
                >
                  <span>Full Catalog</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* 1. Store Hero Carousel */}
            <section
              className="relative rounded-2xl sm:rounded-3xl border border-orange-200/70 dark:border-slate-800 bg-gradient-to-br from-orange-50/90 via-white to-amber-50/40 dark:from-[#170c04] dark:via-slate-900 dark:to-[#040915] text-slate-900 dark:text-white overflow-hidden shadow-xs"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div className="p-4 sm:p-8 lg:p-9">
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-7 items-center">
                  <div className="xl:col-span-7" key={activeSlide}>
                    <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3 py-1 text-[10px] sm:text-[11px] font-mono font-bold text-orange-700 dark:text-orange-300 mb-3">
                      <Sparkles className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                      <span className="truncate">{slide.badge}</span>
                    </div>

                    <h1 className="font-heading text-xl sm:text-3xl lg:text-[2.25rem] font-black text-slate-900 dark:text-white leading-[1.15] tracking-tight">
                      {slide.title}
                    </h1>

                    <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                      {slide.subtitle}
                    </p>

                    <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
                      <Link
                        to={slide.ctaPrimary.href}
                        className="btn-tech-primary !px-5 !py-2.5 !text-xs sm:!text-sm justify-center"
                      >
                        {slide.ctaPrimary.label}
                        <ArrowRight className="h-4 w-4" />
                      </Link>

                      <Link
                        to="/products"
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-orange-400 dark:hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-slate-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 shadow-xs transition-colors"
                      >
                        <span>Explore All Categories</span>
                      </Link>
                    </div>

                    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-orange-200/60 dark:border-slate-800 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                        <ShieldCheck className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
                        <span>{totalCatalogCount || 335}+ Tested Parts</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                        <CreditCard className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Cash on Delivery</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                        <Truck className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
                        <span>Pan-India Dispatch</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-semibold">
                        <Phone className="h-4 w-4 text-orange-600 dark:text-orange-400 shrink-0" />
                        <span>{COMPANY.phones[0]}</span>
                      </div>
                    </div>
                  </div>

                  <div className="xl:col-span-5" key={`img-${activeSlide}`}>
                    <div className="relative mx-auto max-w-md xl:max-w-none rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-2.5 shadow-lg">
                      <div className="relative">
                        <img
                          src={slide.bgImage}
                          alt={slide.title}
                          className="aspect-[16/10] w-full object-cover rounded-xl bg-slate-100 dark:bg-slate-950"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide(
                              (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
                            )
                          }
                          aria-label="Previous slide"
                          className="absolute left-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white shadow-md hover:bg-orange-600 hover:text-white transition-colors"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                          aria-label="Next slide"
                          className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white shadow-md hover:bg-orange-600 hover:text-white transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between px-1 text-[11px]">
                        <span className="font-bold text-slate-700 dark:text-slate-200">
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
                                  ? 'w-6 bg-orange-600 dark:bg-orange-400'
                                  : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-500'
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

            {/* 2. Robu-Style Running Brand Strip */}
            <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xs">
              <BrandMarquee dark={theme === 'dark'} />
            </div>

            {/* 3. Custom Project & Direct Support Banner */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-700/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    <Radio className="h-3 w-3" /> Agricultural Automation
                  </span>
                  <h2 className="mt-2.5 text-lg font-black text-slate-900 dark:text-white">
                    Smart GSM Water Pump Controller
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Control 1 HP to 25 HP agricultural water pumps remotely via normal call or SMS with zero internet required.
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <Link to={GSM_PATH} className="btn-primary !py-2 !px-4 !text-xs">
                    Explore GSM Controller <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div className="rounded-3xl border border-orange-200 dark:border-orange-900/60 bg-gradient-to-br from-orange-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/30 text-slate-900 dark:text-white p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-950/80 border border-orange-200 dark:border-orange-700/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300">
                    <GraduationCap className="h-3.5 w-3.5" /> Engineering &amp; College Projects
                  </span>
                  <h2 className="mt-2.5 text-lg font-black text-slate-900 dark:text-white">
                    Custom Components, PCB &amp; BOM Support
                  </h2>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Send your college or industrial Bill of Materials to get all parts packed together with direct Pune engineering help.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBomModalOpen(true)}
                    className="btn-tech-primary !py-2 !px-4 !text-xs"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    <span>Upload Parts List</span>
                  </button>
                  <Link
                    to="/request/project/idea"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 px-3.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-xs transition-colors"
                  >
                    Project Inquiry
                  </Link>
                  <a
                    href={`https://wa.me/${COMPANY.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-orange-700 dark:text-orange-400 hover:underline ml-auto"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* ── MOBILE LEFT SLIDE-IN CATEGORY DRAWER (< sm screens) ── */}
      {leftDrawerOpen && (
        <div className="fixed inset-0 z-50 sm:hidden">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setLeftDrawerOpen(false)}
          />
          <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-orange-50/70 dark:bg-slate-950/80 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600 text-white">
                  <LayoutGrid className="h-3.5 w-3.5" />
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-white">
                  Categories
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLeftDrawerOpen(false)}
                aria-label="Close categories"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {renderCategoryLinks(() => setLeftDrawerOpen(false))}
            </div>
          </aside>
        </div>
      )}

      <BomModal isOpen={bomModalOpen} onClose={() => setBomModalOpen(false)} />
    </div>
  );
}
