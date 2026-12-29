import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  PhoneCall,
  Radio,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FAQ_CORPORATE } from '@/lib/corporateData';
import { COMPANY } from '@/lib/company';
import { GSM_PATH } from '@/lib/routes';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { BrandMarquee } from '@/components/BrandMarquee';
import { useTheme } from '@/hooks/useTheme';

const BG_SLIDES = [
  {
    image: '/categories/motor-starter-engineering.jpg',
    alt: 'A2 Microtech smart agricultural motor controller engineering',
    caption: 'Smart Agricultural GSM Automation',
  },
  {
    image: '/categories/development-boards.jpg',
    alt: 'Arduino, ESP32, and Raspberry Pi development boards',
    caption: 'Genuine Microcontrollers & Dev Boards',
  },
  {
    image: '/categories/sensors-modules.jpg',
    alt: 'Electronic sensors, relays, and instrumentation modules',
    caption: '200+ Lab-Tested Electronic Components',
  },
  {
    image: '/categories/iot-wireless.jpg',
    alt: 'IoT wireless hardware and prototyping modules',
    caption: 'Custom IoT Prototyping & Engineering R&D',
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

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % BG_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-[#020617] text-slate-900 dark:text-slate-100 transition-colors">
      {/* ── 1. SMOOTH AUTOMATED BACKGROUND SLIDESHOW HERO ── */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-slate-950 text-white">
        {/* Stacked Background Images with Smooth Crossfade & Subtle Zoom */}
        <div className="absolute inset-0 pointer-events-none select-none">
          {BG_SLIDES.map((slide, idx) => {
            const isActive = activeSlide === idx;
            return (
              <img
                key={slide.image}
                src={slide.image}
                alt={slide.alt}
                aria-hidden={!isActive}
                className={`absolute inset-0 h-full w-full object-cover transition-all duration-[1400ms] ease-in-out ${
                  isActive ? 'opacity-100 scale-105' : 'opacity-0 scale-100'
                }`}
              />
            );
          })}

          {/* Crisp Atmospheric Scrim for High Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/35" />
        </div>

        {/* Clean Centered Editorial Content */}
        <div className="container-app relative z-10 py-14 sm:py-24 lg:py-32 max-w-4xl mx-auto text-center space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/35 bg-slate-950/60 backdrop-blur-md px-3.5 py-1 text-[10px] sm:text-[11px] font-mono font-semibold text-orange-300 max-w-full">
            <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse shrink-0" />
            <span className="truncate">{corporateHero.badgeText}</span>
          </div>

          <h1 className="text-[1.7rem] sm:text-5xl lg:text-[3.5rem] font-black tracking-tight text-white font-heading leading-[1.12] drop-shadow-sm">
            {corporateHero.headline}
          </h1>

          <p className="text-xs sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl mx-auto font-normal px-1">
            {corporateHero.subheadline}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap justify-center items-stretch sm:items-center gap-3 px-2 sm:px-0">
            <Link
              to="/electronics"
              className="btn-tech-primary !py-3.5 !px-6 font-black text-xs sm:text-sm justify-center"
            >
              <ShoppingBag className="h-4 w-4 text-orange-100" />
              <span>Open Component Store</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-orange-400/40 bg-orange-600/20 hover:bg-orange-600/30 backdrop-blur-md text-white px-5 py-3.5 text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5"
            >
              <Cpu className="h-4 w-4 text-orange-300" />
              <span>Browse 335+ Parts</span>
            </Link>

            <Link
              to={GSM_PATH}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-5 py-3.5 text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5"
            >
              <Radio className="h-4 w-4 text-orange-400" />
              <span>GSM Motor Controller</span>
            </Link>
          </div>

          {/* Subtle Minimalist Background Slide Indicators */}
          <div className="pt-6 flex flex-col items-center gap-2">
            <p className="text-[11px] font-mono tracking-wide text-slate-300/80 transition-opacity duration-500">
              {BG_SLIDES[activeSlide].caption}
            </p>
            <div className="flex items-center justify-center gap-2">
              {BG_SLIDES.map((slide, idx) => (
                <button
                  key={slide.image}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Show background slide ${idx + 1}: ${slide.caption}`}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    activeSlide === idx
                      ? 'w-8 bg-orange-500'
                      : 'w-2 bg-white/35 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CLEAN QUICK COMPONENT STORE GATEWAY BAR ── */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-3">
        <div className="container-app flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 dark:text-slate-500 shrink-0 mr-1">
              Store Departments:
            </span>
            {[
              { label: 'Dev Boards', to: '/products?category=Development%20Boards' },
              { label: 'Sensors', to: '/products?category=Sensors%20%26%20Modules' },
              { label: 'Motors & Drivers', to: '/products?category=Motors' },
              { label: 'Battery & BMS', to: '/products?category=Battery%20%26%20Power' },
              { label: 'IoT & Relays', to: '/products?category=IOT%20%26%20Wireless' },
              { label: 'Displays', to: '/products?category=Displays' },
              { label: 'Tools & Kits', to: '/products?category=Tools%20%26%20Accessories' },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-orange-700 dark:hover:text-orange-400 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <Link
            to="/products"
            className="hidden md:inline-flex shrink-0 items-center gap-1 text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap"
          >
            <span>All 335+ Components</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <BrandMarquee dark={theme === 'dark'} />

      {/* ── 2. METRICS STRIP: CONCISE PROOF POINTS ── */}
      <section className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070d18] py-8">
        <div className="container-app">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white font-mono">335+</p>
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

      {/* ── 3. THREE CORE PILLARS: CLEAN & FOCUSED ── */}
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
                  Electronics Store (335+ Parts)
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
              <span>Shop All 335+ Components</span>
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
