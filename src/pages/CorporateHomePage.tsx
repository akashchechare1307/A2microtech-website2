import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  PhoneCall,
  Radio,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FAQ_CORPORATE } from '@/lib/corporateData';
import { COMPANY } from '@/lib/company';
import { GSM_PATH } from '@/lib/routes';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { BrandMarquee } from '@/components/BrandMarquee';
import { useTheme } from '@/hooks/useTheme';

interface ShowcaseSlide {
  id: string;
  tabLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageCaption: string;
  highlightTag: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
}

const HOME_SLIDES: ShowcaseSlide[] = [
  {
    id: 'corporate-hero',
    tabLabel: '01 · A2 Microtech',
    badge: 'A2 MICROTECH (A2MICROTECH) · TALWADE, PUNE',
    title: 'Applied Hardware Engineering & Autonomous Electronics',
    subtitle:
      'Makers of smart GSM agricultural motor controllers for Indian farmers and India’s trusted electronics store with 200+ tested boards, sensors, Arduino & ESP32 parts (Cash on Delivery pan-India).',
    image: '/categories/motor-starter-engineering.jpg',
    imageCaption: 'Smart Pump Automation & Tested Lab Hardware',
    highlightTag: 'Flagship Engineering · COD India-Wide',
    primaryCta: { label: 'Explore Electronics Store', to: '/electronics' },
    secondaryCta: { label: 'GSM Motor Controller', to: GSM_PATH },
  },
  {
    id: 'gsm-controller',
    tabLabel: '02 · GSM Pump Starter',
    badge: 'AGRICULTURAL AUTOMATION · 1 HP TO 25 HP',
    title: 'Control Your Farm Water Pump From Any Phone',
    subtitle:
      'Turn agricultural submersible & starter pumps ON or OFF via regular mobile call or SMS. Zero Wi-Fi needed, built for Indian voltage fluctuations and night irrigation safety.',
    image: '/products/gsm-motor-controller.jpg',
    imageCaption: 'A2 Microtech GSM Motor Controller Unit',
    highlightTag: '1,200+ Active Farm Installations',
    primaryCta: { label: 'View GSM Controller Specs', to: GSM_PATH },
    secondaryCta: { label: 'Order with Cash on Delivery', to: '/products?q=GSM' },
  },
  {
    id: 'dev-boards',
    tabLabel: '03 · Boards & ICs',
    badge: '200+ VERIFIED ELECTRONIC COMPONENTS IN STOCK',
    title: 'Arduino, ESP32, Raspberry Pi & Genuine ICs',
    subtitle:
      'Lab-tested microcontrollers, sensors, displays, relays, and motor drivers with same-day dispatch from Pune. Clear Indian Rupee (₹) pricing and student-friendly support.',
    image: '/categories/development-boards.jpg',
    imageCaption: 'Microcontrollers & Robotics Modules Ready to Ship',
    highlightTag: 'Same-Day Pune Dispatch',
    primaryCta: { label: 'Shop All 200+ Products', to: '/products' },
    secondaryCta: { label: 'Browse Electronics Store', to: '/electronics' },
  },
  {
    id: 'custom-bom',
    tabLabel: '04 · Project Kits & BOM',
    badge: 'ENGINEERING PROJECTS & INDUSTRIAL PROTOTYPING',
    title: 'Custom Electronics Projects & Full BOM Fulfillment',
    subtitle:
      'Send your college major project list or industrial Bill of Materials and receive tested components, wiring guidance, and dedicated WhatsApp engineering assistance.',
    image: '/categories/iot-wireless.jpg',
    imageCaption: 'IoT Modules, Sensors & Prototyping Kits',
    highlightTag: 'Direct Pune Engineering Desk',
    primaryCta: { label: 'Submit Project Requirement', to: '/request/project/idea' },
    secondaryCta: { label: 'View Our Portfolio', to: '/portfolio' },
  },
];

const QUICK_CATEGORIES = [
  { label: 'GSM Starters', image: '/products/gsm-motor-controller.jpg', to: GSM_PATH },
  {
    label: 'Dev Boards',
    image: '/categories/development-boards.jpg',
    to: '/products?category=Development%20Boards',
  },
  {
    label: 'Sensors',
    image: '/categories/sensors-modules.jpg',
    to: '/products?category=Sensors%20%26%20Modules',
  },
  {
    label: 'IoT & Wi-Fi',
    image: '/categories/iot-wireless.jpg',
    to: '/products?category=IOT%20%26%20Wireless',
  },
  {
    label: 'Motors',
    image: '/categories/motors.jpg',
    to: '/products?category=Motors',
  },
  {
    label: 'Displays',
    image: '/categories/displays.jpg',
    to: '/products?category=Displays',
  },
  {
    label: 'Battery & Power',
    image: '/categories/battery-power.jpg',
    to: '/products?category=Battery%20%26%20Power',
  },
  {
    label: 'Tools & Kits',
    image: '/categories/tools-accessories.jpg',
    to: '/products?category=Tools%20%26%20Accessories',
  },
];

const PROMO_CARDS = [
  {
    badge: 'Flagship Hardware',
    title: 'GSM Farm Motor Controller',
    desc: 'Call or SMS pump control for 1 HP–25 HP starters.',
    image: '/products/gsm-motor-controller.jpg',
    cta: 'Shop Now',
    to: GSM_PATH,
  },
  {
    badge: 'Top Seller',
    title: 'Arduino, ESP32 & Boards',
    desc: 'Tested microcontrollers shipped fast across India.',
    image: '/categories/development-boards.jpg',
    cta: 'Browse Boards',
    to: '/products?category=Development%20Boards',
  },
  {
    badge: 'Student & Lab Friendly',
    title: 'Sensors, Relays & Displays',
    desc: 'OLEDs, ultrasonic, DHT, drivers & power modules.',
    image: '/categories/sensors-modules.jpg',
    cta: 'Explore Sensors',
    to: '/products?category=Sensors%20%26%20Modules',
  },
  {
    badge: 'Custom Prototyping',
    title: 'College & Bulk BOM Orders',
    desc: 'Share your parts list for bundle pricing & WhatsApp help.',
    image: '/categories/ics.jpg',
    cta: 'Submit List',
    to: '/request/project/idea',
  },
];

export function CorporateHomePage() {
  const { theme } = useTheme();
  const { siteConfig } = useStoreConfig();
  const { corporateHero } = siteConfig;

  usePageMeta({
    title: 'A2 Microtech (A2Microtech) — Hardware Engineering, GSM Controllers & Electronics Store | Pune',
    description:
      'Official website of A2 Microtech Pvt Ltd in Talwade, Pune. Makers of A2 Microtech GSM Smart Agricultural Motor Controllers and A2 Microtech Electronics store with 200+ tested boards, sensors, Arduino & ESP32 parts (Cash on Delivery across India).',
    canonicalPath: '/',
    keywords:
      'A2 Microtech, A2Microtech, A2 Microtech Electronics, A2 Microtech Pune, A2 Microtech Pvt Ltd, GSM motor controller, agricultural pump controller, electronic components store India',
    jsonLd: [
      buildFaqSchema(FAQ_CORPORATE.slice(0, 4)),
      buildBreadcrumbSchema([{ name: 'Home', path: '/' }]),
    ],
  });

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HOME_SLIDES.length);
    }, 4800);
    return () => clearInterval(timer);
  }, [isPaused]);

  const prevSlide = () =>
    setActiveSlide((prev) => (prev - 1 + HOME_SLIDES.length) % HOME_SLIDES.length);
  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % HOME_SLIDES.length);

  const slide = HOME_SLIDES[activeSlide];
  const displayTitle = activeSlide === 0 && corporateHero.headline ? corporateHero.headline : slide.title;
  const displaySubtitle =
    activeSlide === 0 && corporateHero.subheadline ? corporateHero.subheadline : slide.subtitle;
  const displayBadge =
    activeSlide === 0 && corporateHero.badgeText ? corporateHero.badgeText : slide.badge;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors">
      {/* ── 0. FLIPKART / ROBU QUICK CATEGORY ICON BAR ── */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3">
        <div className="container-app">
          <div className="flex items-center justify-between gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-0.5">
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={cat.to}
                className="group flex flex-col items-center gap-1.5 min-w-[78px] sm:min-w-[88px] shrink-0 rounded-xl p-1.5 hover:bg-orange-50 dark:hover:bg-slate-900 transition-colors"
              >
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shadow-2xs group-hover:border-orange-500 group-hover:scale-105 transition-all">
                  <img
                    src={cat.image}
                    alt={cat.label}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 group-hover:text-orange-600 dark:group-hover:text-orange-400 whitespace-nowrap">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 1. AMAZON / FLIPKART / ROBU FULL-WIDTH HERO SLIDESHOW ── */}
      <section className="bg-gradient-to-b from-orange-50/90 via-slate-50 to-slate-50 dark:from-[#160a03] dark:via-[#020617] dark:to-[#020617] pt-5 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="container-app space-y-5">
          <div
            className="relative rounded-3xl border border-orange-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Subtle Orange Corner Accent */}
            <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

            {/* Left / Right Carousel Arrows */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white shadow-md hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-white shadow-md hover:bg-orange-600 hover:text-white hover:border-orange-600 transition-all"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="px-5 py-6 sm:px-14 sm:py-9 lg:py-11">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center" key={slide.id}>
                {/* Left Copy */}
                <div className="lg:col-span-7 space-y-4 text-left animate-fade-in">
                  <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-[11px] font-mono font-bold text-orange-700 dark:text-orange-300">
                    <span className="h-2 w-2 rounded-full bg-orange-600 dark:bg-orange-400 animate-pulse" />
                    <span>{displayBadge}</span>
                  </div>

                  {activeSlide === 0 ? (
                    <h1 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-slate-900 dark:text-white font-heading leading-[1.1]">
                      {displayTitle}
                    </h1>
                  ) : (
                    <h2 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight text-slate-900 dark:text-white font-heading leading-[1.1]">
                      {displayTitle}
                    </h2>
                  )}

                  <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                    {displaySubtitle}
                  </p>

                  {/* Slide Action CTAs */}
                  <div className="pt-1 flex flex-wrap items-center gap-3">
                    <Link
                      to={slide.primaryCta.to}
                      className="btn-tech-primary !py-3 !px-5 font-black text-xs sm:text-sm"
                    >
                      <ShoppingBag className="h-4 w-4 text-orange-100" />
                      <span>{slide.primaryCta.label}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    <Link
                      to={slide.secondaryCta.to}
                      className="inline-flex items-center gap-2 rounded-xl border border-orange-200 dark:border-orange-500/40 bg-orange-50/70 dark:bg-slate-800 hover:bg-orange-100 dark:hover:bg-slate-700 text-orange-800 dark:text-orange-200 px-4 py-3 text-xs sm:text-sm font-bold shadow-2xs transition-all"
                    >
                      <span>{slide.secondaryCta.label}</span>
                    </Link>

                    <Link
                      to="/about"
                      className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-3 text-xs font-bold transition-colors"
                    >
                      <span>About Company</span>
                    </Link>
                  </div>

                  {/* Quick Trust Bar */}
                  <div className="pt-3 grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      Cash on Delivery India-Wide
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                      24–48h Fast Pune Dispatch
                    </span>
                    <span className="flex items-center gap-1.5 col-span-2 sm:col-span-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                      Tested by Pune Engineers
                    </span>
                  </div>
                </div>

                {/* Right Rich Photo Showcase */}
                <div className="lg:col-span-5">
                  <div className="relative rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950 p-2 shadow-lg overflow-hidden">
                    <img
                      src={slide.image}
                      alt={slide.imageCaption}
                      className="aspect-[16/10] w-full rounded-xl object-cover"
                    />
                    <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-md">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 truncate">
                          {slide.highlightTag}
                        </p>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {slide.imageCaption}
                        </p>
                      </div>
                      <Link
                        to={slide.primaryCta.to}
                        className="shrink-0 rounded-lg bg-orange-600 hover:bg-orange-700 text-white px-2.5 py-1.5 text-[11px] font-bold transition-colors"
                      >
                        Open →
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Robu/Amazon-Style Interactive Slide Tabs + Mobile Arrows */}
            <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 px-4 py-2.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {HOME_SLIDES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSlide(idx)}
                    className={`rounded-lg px-3 py-1.5 text-[11px] font-bold whitespace-nowrap transition-all ${
                      activeSlide === idx
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 hover:text-orange-600'
                    }`}
                  >
                    {s.tabLabel}
                  </button>
                ))}
              </div>

              <div className="flex sm:hidden items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={prevSlide}
                  aria-label="Previous slide"
                  className="h-7 w-7 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={nextSlide}
                  aria-label="Next slide"
                  className="h-7 w-7 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* ── AMAZON / FLIPKART 4-CARD FEATURED SHOWCASE ROW ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PROMO_CARDS.map((card) => (
              <Link
                key={card.title}
                to={card.to}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xs hover:border-orange-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/60 px-2 py-0.5 rounded border border-orange-200/70 dark:border-orange-800/50">
                    {card.badge}
                  </span>
                  <h3 className="mt-2 text-sm font-black text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {card.title}
                  </h3>
                  <div className="mt-3 aspect-[16/9] w-full overflow-hidden rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                    <img
                      src={card.image}
                      alt={card.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-2.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400">
                  {card.cta} <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BrandMarquee dark={theme === 'dark'} />

      {/* ── 2. METRICS STRIP: CONCISE PROOF POINTS ── */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070d18] py-8">
        <div className="container-app">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">200+</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Tested Components
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 dark:text-emerald-400 font-mono">1,200+</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Automated Farm Pumps
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-orange-600 dark:text-orange-400 font-mono">24–48h</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Pune Fast Dispatch
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">100%</p>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold uppercase tracking-wider">
                Cash on Delivery (COD)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. THREE CORE PILLARS: PUNCHY & HIGH-IMPACT ── */}
      <section className="py-12 sm:py-16 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="container-app">
          <div className="max-w-2xl mb-9 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 block mb-1">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-heading">
              Built for Farmers, Engineers &amp; Makers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              From field-ready pump automation to certified development boards and custom prototyping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: GSM Agricultural Automation */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 p-6 shadow-xs flex flex-col justify-between hover:border-emerald-400 dark:hover:border-emerald-500/50 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-4 group-hover:scale-105 transition-transform">
                  <Radio className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/30">
                  Flagship Product
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900 dark:text-white">
                  GSM Motor Controller
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Operate 1 HP to 25 HP water pump starters from any mobile phone by call or SMS. 100% no Wi-Fi or internet needed. Compatible with DOL, Star-Delta, and Submersible panels.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <Link
                  to={GSM_PATH}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300"
                >
                  <span>Explore GSM Controller</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 2: Electronics E-Commerce */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 p-6 shadow-xs flex flex-col justify-between hover:border-orange-400 dark:hover:border-orange-500/50 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 mb-4 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-orange-700 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-950 px-2.5 py-0.5 rounded-full border border-orange-200 dark:border-orange-500/30">
                  Commercial Division
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900 dark:text-white">
                  Electronics Store (200+ Parts)
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Genuine microcontrollers (Arduino, ESP32), sensor modules, relay drivers, displays, passives, and robotics kits with same-day dispatch and Cash on Delivery across India.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <Link
                  to="/electronics"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300"
                >
                  <span>Visit Electronics Store</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 3: Applied Engineering & Prototyping */}
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 p-6 shadow-xs flex flex-col justify-between hover:border-amber-400 dark:hover:border-amber-500/50 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-4 group-hover:scale-105 transition-transform">
                  <Cpu className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30">
                  Engineering R&amp;D
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900 dark:text-white">
                  Custom Prototyping &amp; Projects
                </h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Support for engineering student major projects, IoT prototypes, custom PCB layouts, and industrial automation. WhatsApp guidance and component sourcing in Pune.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80">
                <Link
                  to="/request/project/idea"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300"
                >
                  <span>Submit Custom Requirement</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. CONCISE FAQ SECTION: 4 ESSENTIAL QUESTIONS ── */}
      <section className="py-12 sm:py-16 bg-white dark:bg-[#070d18] border-b border-slate-200 dark:border-slate-800">
        <div className="container-app max-w-3xl">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 block mb-1">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-heading">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs overflow-hidden">
            {FAQ_CORPORATE.slice(0, 4).map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  aria-expanded={openFaq === i}
                  aria-controls={`home-faq-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left text-xs sm:text-sm font-bold text-slate-900 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400 transition-transform ${
                      openFaq === i ? 'rotate-180 text-orange-600 dark:text-orange-400' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div
                    id={`home-faq-${i}`}
                    className="px-5 pb-5 pt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950/40"
                  >
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CLEAN BOTTOM CTA ── */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-orange-50 via-white to-slate-50 dark:from-slate-950 dark:via-[#1a0d04] dark:to-slate-950 text-slate-900 dark:text-white text-center">
        <div className="container-app max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 dark:bg-orange-500/20 px-3.5 py-1 text-xs font-semibold text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-500/40">
            <Sparkles className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" />
            <span>Ready to Build or Automate?</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white font-heading">
            Equip Your Farm or Project with Tested Hardware
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            Order directly with Cash on Delivery or speak directly with our engineering team in Talwade, Pune.
          </p>

          <div className="pt-3 flex flex-wrap justify-center gap-3.5">
            <Link
              to="/electronics"
              className="btn-tech-primary py-3 px-6 font-bold text-xs sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Shop All 200+ Components</span>
            </Link>

            <a
              href={`https://wa.me/${COMPANY.whatsapp}?text=Namaste%20A2%20Microtech,%20I%20have%20an%20inquiry.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <PhoneCall className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Direct WhatsApp Support</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
