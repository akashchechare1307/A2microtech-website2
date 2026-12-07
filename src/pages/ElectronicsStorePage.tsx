import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  CreditCard,
  Headphones,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  Sparkles,
  Phone,
  ChevronDown,
  Radio,
  MessageCircle,
  GraduationCap,
  Lightbulb,
  Star,
  Users,
  Package,
  ArrowLeft,
} from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { GsmImage } from '@/components/GsmImage';
import {
  COMPANY,
  CATEGORIES,
  CATEGORY_IMAGES,
  HERO_SLIDES,
  POPULAR_BRANDS,
} from '@/lib/company';
import { GSM } from '@/content/gsmController';
import { GSM_PATH, isGsmProduct } from '@/lib/routes';
import { formatINR } from '@/lib/format';
import { useCart } from '@/context/CartContext';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BomModal } from '@/components/BomModal';
import { useScrollReveal, useCountUp } from '@/hooks/useScrollReveal';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';
import { useStoreConfig } from '@/hooks/useStoreConfig';

/* ── Animated Counter Widget ── */
function AnimatedStat({
  icon: Icon,
  target,
  suffix,
  label,
  delay = 0,
}: {
  icon: React.ElementType;
  target: number;
  suffix: string;
  label: string;
  delay?: number;
}) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const count = useCountUp(target, isVisible, 2000);

  return (
    <div
      ref={ref}
      className={`reveal text-center ${isVisible ? 'revealed' : ''}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 mb-3 stat-glow">
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-3xl sm:text-4xl font-black text-slate-900 font-mono">
        {count}
        {suffix}
      </p>
      <p className="text-xs text-slate-500 font-semibold mt-1">{label}</p>
    </div>
  );
}

/* ── Floating Particle Background ── */
function FloatingParticles() {
  return (
    <>
      <div className="floating-shape floating-shape-1" />
      <div className="floating-shape floating-shape-2" />
      <div className="floating-shape floating-shape-3" />
    </>
  );
}

interface ValuePropItem {
  icon: React.ElementType;
  title: string;
  desc: string;
  color: string;
}

function ValuePropCard({ item, index }: { item: ValuePropItem; index: number }) {
  const { ref, isVisible } = useScrollReveal<HTMLDivElement>();
  const Icon = item.icon;
  return (
    <div
      ref={ref}
      className={`reveal ${isVisible ? 'revealed' : ''} stagger-${index + 1} text-center p-6 rounded-2xl border border-slate-200 bg-white hover:shadow-lg transition-all duration-300 tilt-card stat-glow`}
    >
      <div
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl mb-4 ${
          item.color === 'emerald'
            ? 'bg-emerald-100 text-emerald-700'
            : item.color === 'blue'
            ? 'bg-blue-100 text-blue-700'
            : item.color === 'amber'
            ? 'bg-amber-100 text-amber-700'
            : 'bg-purple-100 text-purple-700'
        }`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-black text-slate-900">{item.title}</h3>
      <p className="text-xs text-slate-500 mt-2 leading-relaxed">{item.desc}</p>
    </div>
  );
}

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
  const loading = false;
  const [activeTab, setActiveTab] = useState<'all' | 'boards' | 'sensors' | 'ics'>('all');
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Scroll reveal refs
  const catSection = useScrollReveal<HTMLDivElement>();
  const productsSection = useScrollReveal<HTMLDivElement>();
  const gsmSection = useScrollReveal<HTMLDivElement>();
  const studentSection = useScrollReveal<HTMLDivElement>();
  const faqSection = useScrollReveal<HTMLDivElement>();
  const ctaSection = useScrollReveal<HTMLDivElement>();
  const audienceSection = useScrollReveal<HTMLDivElement>();
  const projectBanner = useScrollReveal<HTMLDivElement>();
  const brandsSection = useScrollReveal<HTMLDivElement>();

  // Auto-play hero slider
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused]);

  // Fetch products (initialized synchronously for instant render & SSR)

  const filteredProducts = products
    .filter((p) => !isGsmProduct(p))
    .filter((p) => {
      if (activeTab === 'boards') return p.category.toLowerCase().includes('board') || p.category.toLowerCase().includes('arduino') || p.category.toLowerCase().includes('raspberry');
      if (activeTab === 'sensors') return p.category.toLowerCase().includes('sensor') || p.category.toLowerCase().includes('display');
      if (activeTab === 'ics') return p.category.toLowerCase().includes('ic') || p.category.toLowerCase().includes('transistor') || p.category.toLowerCase().includes('diode');
      return true;
    })
    .slice(0, 12);

  const inStock = !!gsm && gsm.stock > 0;

  const valueProps: ValuePropItem[] = [
    { icon: ShieldCheck, title: 'Genuine Components', desc: 'We source directly from trusted distributors. No counterfeit parts.', color: 'emerald' },
    { icon: Truck, title: 'All-India Delivery', desc: 'We deliver to villages, towns, and cities across all Indian states.', color: 'blue' },
    { icon: CreditCard, title: 'Cash on Delivery', desc: 'Pay only when the parcel arrives at your doorstep. No risk.', color: 'amber' },
    { icon: Headphones, title: 'WhatsApp Support', desc: 'Direct project guidance and order tracking via phone and WhatsApp.', color: 'purple' },
  ];

  return (
    <div className="bg-slate-50 text-slate-900 overflow-hidden">
      {/* ============================================================ */}
      {/* 0. DIVISION IDENTITY STRIP                                   */}
      {/* ============================================================ */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 text-white border-b border-emerald-900/40 py-2.5 px-4">
        <div className="container-app flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <span className="rounded-md bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
              Commercial Division
            </span>
            <span className="text-slate-300">
              <strong>A2 Microtech Electronics</strong> — <span className="text-emerald-400">An A2 Microtech business</span>
            </span>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-blue-300 hover:text-white font-semibold transition-colors group"
          >
            <ArrowLeft className="h-3.5 w-3.5 group-hover:-translate-x-0.5 transition-transform" />
            <span>Return to A2 Microtech Corporate Portal</span>
          </Link>
        </div>
      </div>

      {siteConfig.storeBanner.enabled && (
        <div className="bg-amber-400 text-slate-950 border-b border-amber-500 py-2.5 px-4">
          <div className="container-app flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-bold text-center">
            <span>{siteConfig.storeBanner.text}</span>
            {siteConfig.storeBanner.ctaLabel && (
              <Link
                to={siteConfig.storeBanner.ctaLink || '/products'}
                className="rounded-lg bg-slate-950 text-white px-3 py-1 text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                {siteConfig.storeBanner.ctaLabel} →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. FRESH HERO SECTION WITH FLOATING ANIMATIONS              */}
      {/* ============================================================ */}
      <section
        className="relative bg-gradient-to-b from-emerald-50/70 via-white to-slate-50 overflow-hidden min-h-[500px] lg:min-h-[560px] flex items-center border-b border-emerald-100"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="absolute inset-0 bg-fresh-grid opacity-60 pointer-events-none" />
        <FloatingParticles />

        <div className="container-app relative z-10 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7" key={activeSlide}>
              <div className="hero-badge-animated inline-flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-100/80 px-3.5 py-1 text-xs font-bold text-emerald-900 mb-4 shadow-xs">
                <Sparkles className="h-3.5 w-3.5 text-emerald-700" />
                <span>{HERO_SLIDES[activeSlide].badge}</span>
              </div>

              <h1 className="hero-text-animated font-heading text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 leading-[1.15] tracking-tight">
                {HERO_SLIDES[activeSlide].title}
              </h1>

              <p className="hero-subtitle-animated mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {HERO_SLIDES[activeSlide].subtitle}
              </p>

              <div className="hero-cta-animated mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to={HERO_SLIDES[activeSlide].ctaPrimary.href}
                  className="btn-primary btn-magnetic btn-ripple !px-7 !py-3.5 !text-sm"
                >
                  {HERO_SLIDES[activeSlide].ctaPrimary.label}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                {HERO_SLIDES[activeSlide].ctaSecondary.href.startsWith('http') ? (
                  <a
                    href={HERO_SLIDES[activeSlide].ctaSecondary.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-magnetic inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 px-6 py-3.5 text-sm font-bold text-emerald-800 shadow-xs transition-colors"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    {HERO_SLIDES[activeSlide].ctaSecondary.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setBomModalOpen(true)}
                    className="btn-magnetic inline-flex items-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-xs transition-colors"
                  >
                    <FileSpreadsheet className="h-4 w-4" />
                    {HERO_SLIDES[activeSlide].ctaSecondary.label}
                  </button>
                )}
              </div>

              <div className="hero-cta-animated mt-8 flex flex-wrap items-center gap-5 pt-5 border-t border-slate-200 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <CreditCard className="h-4 w-4 text-emerald-600" />
                  <span>Cash on Delivery (COD)</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Truck className="h-4 w-4 text-amber-600" />
                  <span>Delivery Across India</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-700">
                  <Phone className="h-4 w-4 text-emerald-600" />
                  <span>Call: {COMPANY.phones[0]}</span>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative" key={`img-${activeSlide}`}>
              <div className="hero-image-animated relative mx-auto w-full max-w-md lg:max-w-none overflow-hidden rounded-3xl border-2 border-emerald-200/80 bg-white shadow-xl p-3 tilt-card">
                <img
                  src={HERO_SLIDES[activeSlide].bgImage}
                  alt={HERO_SLIDES[activeSlide].title}
                  className="aspect-[4/3] w-full object-cover rounded-2xl"
                />
                <div className="p-3 bg-emerald-50/70 rounded-xl mt-3 flex items-center justify-between text-xs shimmer-border">
                  <span className="font-bold text-emerald-900">
                    A2 Microtech Electronics
                  </span>
                  <span className="font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                    An A2 Microtech business
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 mt-4">
                {HERO_SLIDES.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveSlide(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all duration-500 ${
                      activeSlide === idx ? 'w-8 bg-emerald-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 1B. STATS BAR                                               */}
      {/* ============================================================ */}
      <section className="bg-white border-b border-slate-200 py-10">
        <div className="container-app grid grid-cols-2 md:grid-cols-4 gap-8">
          <AnimatedStat icon={Package} target={200} suffix="+" label="Components in Stock" delay={0} />
          <AnimatedStat icon={Users} target={500} suffix="+" label="Happy Customers" delay={0.1} />
          <AnimatedStat icon={Truck} target={15000} suffix="+" label="Pin Codes Served" delay={0.2} />
          <AnimatedStat icon={Star} target={4} suffix=".8★" label="Customer Rating" delay={0.3} />
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. DUAL AUDIENCE CHOICE (FARMERS & STUDENTS)                 */}
      {/* ============================================================ */}
      <section className="container-app py-8">
        <div
          ref={audienceSection.ref}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Card 1: For Indian Farmers */}
          <div className={`reveal ${audienceSection.isVisible ? 'revealed' : ''} stagger-1 rounded-3xl border-2 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 p-6 sm:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow tilt-card`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <Radio className="h-3.5 w-3.5" /> शेतकरी बांधवांसाठी (For Farmers)
                </span>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  Cash on Delivery
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                GSM Mobile Motor Controller (पंप स्टार्टर)
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                घरी बसून मोबाईलवरून शेतीचा पाण्याचा पंप सुरू किंवा बंद करा. साधा मोबाईल किंवा स्मार्टफोन दोन्ही चालतो. इंटरनेट किंवा वायफाय ची गरज नाही.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>मोबाईल कॉल किंवा SMS ने चालू/बंद</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>रात्री शेतात जाण्याची गरज नाही</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>कोणतेही सिम कार्ड (SIM Card) चालते</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>पंप सुरक्षित ठेवते</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-emerald-100 flex flex-wrap items-center gap-3">
              <Link
                to={GSM_PATH}
                className="btn-primary btn-magnetic btn-ripple !py-2.5 !px-5"
              >
                माहिती व वैशिष्ट्ये पहा <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`tel:${COMPANY.phones[0]}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800"
              >
                <Phone className="h-4 w-4 text-emerald-600" />
                कॉल करा: {COMPANY.phones[0]}
              </a>
            </div>
          </div>

          {/* Card 2: For Students */}
          <div className={`reveal ${audienceSection.isVisible ? 'revealed' : ''} stagger-2 rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50/70 via-white to-blue-50/20 p-6 sm:p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow tilt-card`}>
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 text-white px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  <GraduationCap className="h-3.5 w-3.5" /> College & School Students
                </span>
                <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full">
                  Student Friendly Pricing (₹)
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                Project Components & Robotics Hardware
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Everything you need for diploma, degree, and engineering final-year projects under one roof. Genuine boards, sensors, and modules.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Arduino UNO, Nano, ESP32 & Pi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Ultrasonic, DHT, Gas & IR Sensors</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>Servo, Stepper Motors & L298N</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>WhatsApp Project Doubt Assistance</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-blue-100 flex flex-wrap items-center gap-3">
              <Link
                to="/products"
                className="btn-magnetic btn-ripple inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white shadow-xs"
              >
                Explore Components <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setBomModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800"
              >
                <FileSpreadsheet className="h-4 w-4 text-amber-500" />
                Send Project Parts List
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2B. CUSTOM PROJECT IDEA REDIRECT                             */}
      {/* ============================================================ */}
      <section className="container-app py-4">
        <div
          ref={projectBanner.ref}
          className={`reveal-scale ${projectBanner.isVisible ? 'revealed' : ''} relative overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-700 via-emerald-800 to-teal-900 p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6 shimmer-border`}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md text-amber-300 animate-float">
              <Lightbulb className="h-7 w-7" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold sm:text-2xl text-white">
                Have a <span className="gradient-text-animated" style={{WebkitTextFillColor: 'transparent'}}>Custom Project Idea?</span>
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-emerald-100 max-w-xl">
                Submit your college or agricultural automation requirement &amp; get component lists, circuit schematics, and WhatsApp guidance from our Pune lab.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/request/project/idea"
              className="btn-kisan btn-magnetic btn-ripple !py-3 !px-6 text-xs sm:text-sm shadow-md"
            >
              Submit Project Idea →
            </Link>
            <Link
              to="/myorders"
              className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 hover:bg-white/20 px-4 py-3 text-xs font-bold text-white transition-colors"
            >
              Track Order / My Orders
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. POPULAR PLATFORMS (MARQUEE)                               */}
      {/* ============================================================ */}
      <section
        ref={brandsSection.ref}
        className={`reveal ${brandsSection.isVisible ? 'revealed' : ''} bg-white py-8 border-y border-slate-200`}
      >
        <div className="container-app mb-4 text-center">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Popular Platforms & Components We Stock
          </p>
        </div>

        <div className="relative w-full overflow-hidden flex flex-col gap-4">
          <div className="flex animate-marquee pause-hover items-center gap-4 whitespace-nowrap">
            {[...POPULAR_BRANDS, ...POPULAR_BRANDS, ...POPULAR_BRANDS].map((brand, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 shadow-xs hover:border-emerald-500 hover:bg-emerald-50/40 transition-all duration-300 hover:-translate-y-0.5 shrink-0"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white border border-slate-200 text-emerald-600">
                  <Cpu className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold text-slate-900">{brand.name}</p>
                  <p className="text-[10px] text-slate-500">{brand.tag}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. COMPONENT CATEGORIES                                      */}
      {/* ============================================================ */}
      <section className="py-12 sm:py-16 container-app">
        <div
          ref={catSection.ref}
          className={`reveal ${catSection.isVisible ? 'revealed' : ''}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
                Shop by Category
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Electronic Components & Accessories
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                All items in stock with pricing in Indian Rupees (₹).
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>View All Categories</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {CATEGORIES.map((cat, index) => (
              <Link
                key={cat}
                to={`/products?category=${encodeURIComponent(cat)}`}
                className={`reveal ${catSection.isVisible ? 'revealed' : ''} stagger-${index + 1} group rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:border-emerald-500 hover:shadow-lg transition-all duration-300 flex flex-col tilt-card`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={CATEGORY_IMAGES[cat]}
                    alt={cat}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  <h3 className="absolute bottom-2.5 left-3 right-3 text-xs sm:text-sm font-bold text-white">
                    {cat}
                  </h3>
                </div>
                <div className="p-2.5 flex items-center justify-between text-xs bg-white text-slate-600">
                  <span className="text-[11px]">Explore</span>
                  <ArrowRight className="h-3.5 w-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. FEATURED PRODUCTS                                         */}
      {/* ============================================================ */}
      <section className="py-12 sm:py-16 bg-white border-y border-slate-200">
        <div
          ref={productsSection.ref}
          className={`container-app reveal ${productsSection.isVisible ? 'revealed' : ''}`}
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
              <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
                Featured Store Items
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Popular Hardware (In Stock)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Prices shown in Indian Rupees (₹) · Cash on Delivery available
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all' as const, label: 'All Items' },
                { id: 'boards' as const, label: 'Development Boards' },
                { id: 'sensors' as const, label: 'Sensors' },
                { id: 'ics' as const, label: 'ICs & Modules' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-emerald-600 text-white shadow-xs shadow-emerald-600/20'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-72 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((p, index) => (
                <div
                  key={p.id}
                  className={`reveal ${productsSection.isVisible ? 'revealed' : ''} stagger-${index + 1}`}
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 text-center">
            <Link
              to="/products"
              className="btn-secondary btn-magnetic !px-8 !py-3"
            >
              Browse Complete Catalog in Rupees (₹)
              <ArrowRight className="h-4 w-4 text-emerald-600" />
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. SPOTLIGHT: GSM MOTOR CONTROLLER (FOR FARMERS)             */}
      {/* ============================================================ */}
      <section className="py-14 sm:py-20 container-app">
        <div
          ref={gsmSection.ref}
          className={`reveal-scale ${gsmSection.isVisible ? 'revealed' : ''} rounded-3xl border-2 border-emerald-300 bg-emerald-50/40 p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-8 items-center`}
        >
          <div className={`reveal-left ${gsmSection.isVisible ? 'revealed' : ''} stagger-1 relative rounded-2xl bg-white p-6 flex items-center justify-center border border-emerald-200 overflow-hidden shadow-xs`}>
            <div className="absolute top-3 left-3 z-10">
              <span className="rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                कृषी पंप स्टार्टर (Motor Controller)
              </span>
            </div>
            <GsmImage
              src={gsm?.image}
              className="aspect-[4/3] w-full max-w-md object-contain"
            />
          </div>

          <div className={`reveal-right ${gsmSection.isVisible ? 'revealed' : ''} stagger-2`}>
            <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Agricultural Product · शेतीसाठी
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              {GSM.name} (GSM मोबाईल स्टार्टर)
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {GSM.intro}
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {GSM.benefits.map((b, i) => (
                <div
                  key={i}
                  className={`reveal ${gsmSection.isVisible ? 'revealed' : ''} stagger-${i + 3} flex items-start gap-2.5 rounded-xl bg-white p-3 border border-emerald-200 hover:shadow-md transition-shadow duration-300`}
                >
                  <Radio className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-bold text-slate-900">{b.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{b.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              {gsm ? (
                <div className="flex flex-col">
                  <span className="text-2xl font-black font-mono text-slate-900">
                    {formatINR(Number(gsm.price))}
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold">
                    Cash on Delivery Available
                  </span>
                </div>
              ) : null}

              <div className="flex items-center gap-3">
                <Link to={GSM_PATH} className="btn-primary btn-magnetic btn-ripple !px-6 !py-3">
                  Full Details & Booking <ArrowRight className="h-4 w-4" />
                </Link>
                {gsm && inStock && (
                  <button
                    onClick={() => addToCart(gsm, 1)}
                    className="btn-secondary btn-magnetic !px-5 !py-3"
                  >
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. STUDENT & PROJECT LIST INQUIRY                            */}
      {/* ============================================================ */}
      <section id="student-list" className="bg-white py-14 border-y border-slate-200">
        <div
          ref={studentSection.ref}
          className="container-app grid grid-cols-1 lg:grid-cols-2 gap-10 items-center"
        >
          <div className={`reveal-left ${studentSection.isVisible ? 'revealed' : ''}`}>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-800 mb-3">
              <GraduationCap className="h-4 w-4" /> Student & College Project Support
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
              Working on a College or DIY Project?
            </h2>
            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Send us your project circuit component list or Bill of Materials. We provide all the needed parts in a single parcel with student-friendly pricing in Rupees (₹) and guidance on WhatsApp.
            </p>

            <div className="mt-5 space-y-2 text-xs font-bold text-slate-700">
              {[
                'Single parcel delivery with all sensors, boards and wires',
                'Affordable student pricing in Rupees (₹)',
                'Friendly guidance if you are confused about pinouts or models',
              ].map((item, i) => (
                <div key={i} className={`reveal ${studentSection.isVisible ? 'revealed' : ''} stagger-${i + 1} flex items-center gap-2`}>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setBomModalOpen(true)}
                className="btn-primary btn-magnetic btn-ripple !px-6 !py-3"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Upload Project Component List
              </button>
              <a
                href={`https://wa.me/${COMPANY.whatsapp}?text=Hello%20A2%20Microtech%2C%20I%20am%20a%20student%20and%20need%20components%20for%20my%20project`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-magnetic inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-5 py-3 text-xs font-bold text-slate-800"
              >
                <MessageCircle className="h-4 w-4 text-emerald-600" />
                Ask on WhatsApp
              </a>
            </div>
          </div>

          <div
            onClick={() => setBomModalOpen(true)}
            className={`reveal-right ${studentSection.isVisible ? 'revealed' : ''} cursor-pointer group rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center hover:border-emerald-500 hover:bg-emerald-50/20 transition-all shadow-xs tilt-card`}
          >
            <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 group-hover:scale-110 transition-transform duration-300">
              <FileSpreadsheet className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              Paste or Upload Your Parts List
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Excel file, text list, or photo of component list
            </p>
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-5 py-2.5 text-xs font-bold group-hover:shadow-lg transition-shadow">
              <span>Open List Submission Form</span>
              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 8. WHY CHOOSE STRIP                                          */}
      {/* ============================================================ */}
      <section className="py-14 container-app">
        <div className="text-center mb-10">
          <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
            Why Choose Us
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Trusted by Students & Farmers Across India
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {valueProps.map((item, i) => (
            <ValuePropCard key={item.title} item={item} index={i} />
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 9. FREQUENTLY ASKED QUESTIONS                                */}
      {/* ============================================================ */}
      <section className="py-14 container-app max-w-3xl bg-slate-50">
        <div
          ref={faqSection.ref}
          className={`reveal ${faqSection.isVisible ? 'revealed' : ''}`}
        >
          <div className="text-center mb-10">
            <span className="text-emerald-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Questions & Answers
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {COMPANY.faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className={`reveal ${faqSection.isVisible ? 'revealed' : ''} stagger-${index + 1} rounded-2xl border border-slate-200 bg-white overflow-hidden transition-all shadow-xs hover:shadow-md duration-300`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between p-4 sm:p-5 text-left text-xs sm:text-sm font-bold text-slate-900 hover:text-emerald-700 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform duration-300 shrink-0 ml-4 ${
                        isOpen ? 'rotate-180 text-emerald-600' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-400 ease-in-out ${
                      isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    <div className="px-4 sm:px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50 pt-3">
                      {faq.a}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 10. CALL & WHATSAPP SUPPORT CTA                              */}
      {/* ============================================================ */}
      <section className="bg-emerald-800 text-white py-14 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-fresh-grid" style={{ filter: 'invert(1)' }} />
        </div>

        <div
          ref={ctaSection.ref}
          className={`reveal-scale ${ctaSection.isVisible ? 'revealed' : ''} container-app max-w-2xl mx-auto relative z-10`}
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/10 mb-5 backdrop-blur-sm">
            <Headphones className="h-8 w-8 text-emerald-200" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">
            Need Help With An Order Or Project?
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-emerald-100">
            We are based in Pune and deliver across India with Cash on Delivery. Speak with our team directly.
          </p>

          <div className="mt-6 flex flex-wrap justify-center items-center gap-3">
            <a
              href={`tel:${COMPANY.phones[0]}`}
              className="btn-magnetic btn-ripple inline-flex items-center gap-2 rounded-xl bg-white text-emerald-900 hover:bg-emerald-50 px-6 py-3 text-xs font-bold shadow-sm transition-colors"
            >
              <Phone className="h-4 w-4 text-emerald-700" />
              Call: {COMPANY.phones[0]}
            </a>
            <a
              href={`https://wa.me/${COMPANY.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-magnetic btn-ripple inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 px-6 py-3 text-xs font-bold text-white shadow-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Help (+91 {COMPANY.whatsapp})
            </a>
          </div>
        </div>
      </section>

      <BomModal isOpen={bomModalOpen} onClose={() => setBomModalOpen(false)} />
    </div>
  );
}
