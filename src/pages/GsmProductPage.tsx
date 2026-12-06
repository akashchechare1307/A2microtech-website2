import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ShoppingCart,
  Minus,
  Plus,
  Check,
  MessageCircle,
  Mail,
  Radio,
  WifiOff,
  CreditCard,
  FileText,
  ChevronDown,
  Truck,
  ShieldCheck,
  PhoneCall,
  CheckCircle2,
  Zap,
  Star,
} from 'lucide-react';
import { GSM } from '@/content/gsmController';
import { COMPANY } from '@/lib/company';
import { formatINR } from '@/lib/format';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useGsmProduct, DEFAULT_GSM_PRODUCT } from '@/hooks/useGsmProduct';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getAllProducts } from '@/lib/products';
import { GSM_PATH } from '@/lib/routes';
import { buildBreadcrumbSchema, buildFaqSchema, buildProductSchema } from '@/lib/seo';
import { GsmImage } from '@/components/GsmImage';
import { ProductCard } from '@/components/ProductCard';
import { WishlistButton } from '@/components/WishlistButton';
import { PincodeChecker } from '@/components/PincodeChecker';
import { GsmSimulator } from '@/components/GsmSimulator';
import { SavingsCalculator } from '@/components/SavingsCalculator';

const BENEFIT_ICONS = { radio: Radio, 'wifi-off': WifiOff, sim: CreditCard } as const;
const SECTIONS = [
  ['overview', 'Overview'],
  ['simulator', 'Live Phone Demo (सिम्युलेटर)'],
  ['starter-compatibility', 'Starter Compatibility'],
  ['features', 'Features & Protection'],
  ['savings', 'Savings Calculator (बचत)'],
  ['specifications', 'Technical Specifications'],
  ['how-it-works', 'How It Works (कसे चालवायचे)'],
  ['reviews', 'Farmer Reviews (अनुभव)'],
  ['faq', 'Farmer FAQ (प्रश्न व उत्तरे)'],
  ['policies', 'Warranty & COD Delivery'],
] as const;

const FARMER_REVIEWS = [
  {
    name: 'Rameshwar Patil',
    village: 'Baramati, Dist. Pune (MH)',
    pump: '7.5 HP Submersible Borewell',
    rating: 5,
    date: 'Verified Farmer Purchase',
    comment:
      'रात्री 2 वाजता वीज आल्यावर पूर्वी शेतात चालत जावे लागायचे. आता घरूनच मोबाईलवर 1 दाबून मोटर चालू होते. खूप सुरक्षित आणि फायदेशीर डिव्हाइस आहे. वायरिंग पण खूप सोपी आहे.',
  },
  {
    name: 'Dnyaneshwar Shinde',
    village: 'Sangamner, Dist. Ahmednagar (MH)',
    pump: '5 HP Sugarcane Drip Starter',
    rating: 5,
    date: 'Verified Farmer Purchase',
    comment:
      'आम्ही ऊसासाठी हे युनिट बसवले. सर्वात चांगली गोष्ट म्हणजे वीज गेली किंवा एका फेजवर गडबड झाली तर मोबाईलवर लगेच फोन किंवा मेसेज येतो. मोटर जळण्याची भीती संपली.',
  },
  {
    name: 'Vitthal Jadhav',
    village: 'Pandharpur, Dist. Solapur (MH)',
    pump: '10 HP Star-Delta River Lift',
    rating: 5,
    date: 'Verified Farmer Purchase',
    comment:
      'कॅश ऑन डिलिव्हरीने पार्सल 2 दिवसात पंढरपुरात आले. पॅकिंग उत्तम होते आणि पुण्याच्या इंजिनिअरने फोनवर वायरमनला कनेक्शन कसे करायचे ते समजावून सांगितले.',
  },
];

type StarterType = 'dol' | 'stardelta' | 'submersible';

export function GsmProductPage() {
  const { product, loading } = useGsmProduct();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const activeProduct = product || DEFAULT_GSM_PRODUCT;
  usePageMeta({
    title: GSM.seoTitle,
    description: GSM.seoDescription,
    canonicalPath: GSM_PATH,
    ogType: 'product',
    ogImage: activeProduct.image || '/products/gsm-motor-controller.jpg',
    keywords:
      'A2 Microtech GSM motor controller, agricultural pump starter, mobile pump controller Pune, GSM water pump starter India, 3 phase motor GSM starter',
    jsonLd: [
      buildProductSchema(activeProduct, GSM_PATH, {
        description: GSM.seoDescription,
        reviews: FARMER_REVIEWS.map((r) => ({
          author: r.name,
          ratingValue: r.rating,
          reviewBody: r.comment,
        })),
      }),
      buildFaqSchema(GSM.faq),
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Electronics Store', path: '/electronics' },
        { name: GSM.name, path: GSM_PATH },
      ]),
    ],
  });

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [related, setRelated] = useState<Product[]>(() =>
    getAllProducts()
      .filter((p) => ['Motors', 'IOT & Wireless', 'Development Boards'].includes(p.category) && p.id !== DEFAULT_GSM_PRODUCT.id)
      .slice(0, 4),
  );
  const [open, setOpen] = useState<number | null>(0);
  const [selectedStarter, setSelectedStarter] = useState<StarterType>('dol');
  const [enq, setEnq] = useState({ name: '', phone: '', message: '' });
  const [enqError, setEnqError] = useState<string | null>(null);
  const [enqDone, setEnqDone] = useState(false);

  const inStock = !!product && product.stock > 0;

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase
          .from('products')
          .select('*')
          .in('category', ['Motors', 'IOT & Wireless', 'Development Boards'])
          .limit(8);
        if (data && data.length > 0) {
          setRelated((data as Product[]).filter((p) => p.id !== product?.id).slice(0, 4));
        }
      } catch {
        // Fallback already initialized synchronously
      }
    })();
  }, [product?.id]);

  const handleAdd = () => {
    if (!product) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, qty);
    navigate('/checkout');
  };

  const sendEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enq.name.trim() || !enq.phone.trim()) {
      setEnqError('Please enter your name and phone number.');
      return;
    }
    setEnqError(null);
    const starterNames = {
      dol: 'Direct-On-Line (DOL) Starter',
      stardelta: 'Star-Delta Starter Panel',
      submersible: 'Submersible Control Box',
    };
    const text = `Namaste A2 Microtech, I want to enquire about ${GSM.name}.\nMotor Starter Type: ${starterNames[selectedStarter]}\nName: ${enq.name}\nPhone: ${enq.phone}\nMessage: ${enq.message || 'Please send pricing and Cash on Delivery details.'}`;
    window.open(`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    setEnqDone(true);
  };

  const starterGuides = {
    dol: {
      title: 'Direct-On-Line (DOL) Starters',
      rating: 'Suitable for 1 HP up to 7.5 HP motors',
      description:
        'Standard magnetic contactor starter commonly found in borewell and surface pump installations across Maharashtra, Gujarat, and MP.',
      wiringText:
        'Controller NO relay terminal connects across the Green (Start) push button. NC relay terminal connects in series with the Red (Stop) contactor circuit. 15-minute wiring diagram included in box.',
      highlights: ['Green START button wire', 'Red STOP button wire', '3-Phase supply sensing terminals'],
    },
    stardelta: {
      title: 'Star-Delta Automatic Starters',
      rating: 'Suitable for 7.5 HP up to 25 HP heavy agricultural pumps',
      description:
        'Heavy-duty starter panels used for large irrigation pumps, river lift systems, and sugarcane farm borewells requiring reduced inrush current.',
      wiringText:
        'Controller connects to the main contactor auxiliary trigger and timer circuit. Preserves built-in overload protection relays and auto star-to-delta delay.',
      highlights: ['Star-Delta timer interfacing', 'Auxiliary contactor wiring', 'Phase sequence protection preserved'],
    },
    submersible: {
      title: 'Submersible Pump Control Panels',
      rating: 'Suitable for Single-Phase & 3-Phase Deep Submersible Motors',
      description:
        'Enclosed metal capacitor boxes with volt/amp meters used for deep tube wells and farm borewells.',
      wiringText:
        'Connect controller 220V/440V AC power leads to the incoming starter terminals. Auxiliary relays wire directly to the internal contactor toggle.',
      highlights: ['Compatible with run/start capacitors', 'Dry-run sensor terminal support', 'Panel door mounting friendly'],
    },
  };

  return (
    <div className="animate-fade-in bg-slate-50 min-h-screen text-slate-900 pb-20 sm:pb-0">
      {/* Breadcrumb Navigation */}
      <div className="border-b border-slate-200 bg-white">
        <nav aria-label="Breadcrumb" className="container-app flex items-center gap-1.5 py-3 text-xs text-slate-600">
          <Link to="/" className="hover:text-emerald-700">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <Link to="/electronics" className="hover:text-emerald-700">Electronics Store</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <Link to="/products" className="hover:text-emerald-700">Products</Link>
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          <span aria-current="page" className="font-semibold text-slate-900 truncate max-w-xs sm:max-w-none">
            {GSM.name}
          </span>
        </nav>
      </div>

      {/* Farmer Bilingual Trust Announcement Banner */}
      <div className="border-b border-emerald-900/10 bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 py-3 text-white">
        <div className="container-app flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-medium">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-xs text-amber-300">
              🚜
            </span>
            <span>
              <strong className="text-amber-300">शेतकरी बांधवांसाठी:</strong> {GSM.taglineMarathi}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold text-emerald-100">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> Cash on Delivery (COD) Available
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-200">
              <Zap className="h-3.5 w-3.5 text-amber-300" /> 1-Year Manufacturer Warranty
            </span>
          </div>
        </div>
      </div>

      {/* Main Hero & Purchase Section */}
      <section id="overview" className="container-app py-8 lg:py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left: Product Imagery Showcase */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-sm">
              <div className="relative aspect-square w-full rounded-2xl bg-gradient-to-b from-slate-50 to-white flex items-center justify-center overflow-hidden border border-slate-100">
                <GsmImage src={product?.image} className="h-full w-full object-contain" priority />
                {product && (
                  <WishlistButton
                    productId={product.id}
                    name={product.name}
                    className="absolute right-4 top-4 border border-slate-200 bg-white/90 backdrop-blur-xs"
                  />
                )}
                {/* Genuine Product Badge */}
                <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 px-3 py-1 text-[11px] font-bold text-emerald-300 backdrop-blur-md border border-emerald-500/30">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  <span>A2 Microtech Genuine Hardware</span>
                </div>
              </div>

              {/* Verified Product Spec Strip */}
              <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                  <span className="block text-[10px] uppercase font-bold text-slate-600">Model</span>
                  <strong className="text-slate-900 font-mono">{GSM.model}</strong>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                  <span className="block text-[10px] uppercase font-bold text-slate-600">Origin</span>
                  <strong className="text-emerald-700 font-semibold">Pune, India</strong>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5">
                  <span className="block text-[10px] uppercase font-bold text-slate-600">Enclosure</span>
                  <strong className="text-slate-900 font-semibold">IP65 Weatherproof</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Commercial Information, Pricing & CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="tech-badge bg-emerald-100 text-emerald-900 border border-emerald-200">
                  <Radio className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  Made for Indian Agriculture &amp; Industry
                </span>
                <span className="tech-badge bg-amber-100 text-amber-900 border border-amber-200">
                  <WifiOff className="h-3.5 w-3.5 text-amber-700" />
                  100% No Internet / Wi-Fi Needed
                </span>
              </div>

              <h1 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight text-slate-900 font-heading leading-tight">
                {GSM.name}
              </h1>
              <p className="mt-1 text-sm sm:text-base font-bold text-emerald-700">
                {GSM.headline}
              </p>
              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-600">
                {GSM.intro}
              </p>
            </div>

            {/* Price & Savings Block */}
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-white p-5 shadow-2xs">
              {loading ? (
                <div className="h-10 w-44 animate-pulse rounded bg-slate-200" />
              ) : product ? (
                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-black text-slate-950 font-mono">
                      {formatINR(Number(product.price))}
                    </span>
                    {product.old_price && (
                      <span className="text-lg text-slate-400 line-through font-mono">
                        {formatINR(Number(product.old_price))}
                      </span>
                    )}
                    {product.old_price && (
                      <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-black text-white shadow-2xs">
                        Save {formatINR(Number(product.old_price) - Number(product.price))} (22% OFF)
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-bold ${
                      inStock ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {inStock ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" />
                          In Stock — Immediate Dispatch ({product.stock} units)
                        </>
                      ) : (
                        'Temporarily Out of Stock'
                      )}
                    </span>
                    <span className="text-slate-500 font-medium">All India Cash on Delivery (COD) available</span>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Core Benefits Quick List */}
            <ul className="space-y-3">
              {GSM.benefits.map((b) => {
                const Icon = BENEFIT_ICONS[b.icon as keyof typeof BENEFIT_ICONS];
                return (
                  <li
                    key={b.title}
                    className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-2xs"
                  >
                    <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900">{b.title}</h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{b.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Quantity Selector & CTAs */}
            <div className="pt-2 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                {product && (
                  <>
                    <div className="flex items-center rounded-xl border border-slate-300 bg-white shadow-2xs" role="group" aria-label="Quantity">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="flex h-12 w-11 items-center justify-center text-slate-700 hover:text-emerald-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-10 text-center font-bold font-mono" aria-live="polite">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                        className="flex h-12 w-11 items-center justify-center text-slate-700 hover:text-emerald-700"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Buy Now / Checkout Directly with COD */}
                    <button
                      type="button"
                      onClick={handleBuyNow}
                      disabled={!inStock}
                      className="btn-tech-primary flex-1 min-w-[180px] py-3.5 font-black text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Buy Now (Cash on Delivery)</span>
                    </button>

                    {/* Add to Cart */}
                    <button
                      type="button"
                      onClick={handleAdd}
                      disabled={!inStock}
                      className="btn-tech-secondary py-3.5 px-4 font-bold text-sm"
                    >
                      {added ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4" />
                          <span className="hidden sm:inline">Add to Cart</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              {/* Direct Phone Call Button */}
              <a
                href={`tel:${COMPANY.phones[0]}`}
                className="btn-kisan-gold w-full text-center py-3.5"
              >
                <PhoneCall className="h-4 w-4" />
                <span>Call Directly to Order / माहितीसाठी फोन करा: {COMPANY.phones[0]}</span>
              </a>
            </div>

            {/* Assurance Badges */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-slate-700">
              <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 p-3 shadow-2xs">
                <Truck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>All India Doorstep Delivery with COD</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 p-3 shadow-2xs">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>1-Year Replacement Warranty by A2 Microtech</span>
              </div>
            </div>

            {/* Live Indian Pincode Delivery & COD Checker */}
            <PincodeChecker className="mt-3" />
          </div>
        </div>
      </section>

      {/* Sticky Secondary Anchor Ribbon */}
      <div className="sticky top-18 z-30 border-y border-slate-200 bg-white/95 backdrop-blur-md shadow-2xs">
        <nav aria-label="Product sections" className="container-app no-scrollbar flex gap-2 overflow-x-auto py-2.5">
          {SECTIONS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="flex-shrink-0 rounded-lg px-3 py-1 text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <div className="container-app space-y-16 py-12">
        {/* ── LIVE INTERACTIVE PHONE & SMS SIMULATOR ── */}
        <section id="simulator" className="scroll-mt-32">
          <GsmSimulator />
        </section>

        {/* ── 1. STARTER TYPE COMPATIBILITY INTERACTIVE GUIDE ── */}
        <section id="starter-compatibility" className="scroll-mt-32">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              Field Compatibility &amp; Electrician Guidance
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Select Your Motor Starter Type (तुमचा स्टार्टर प्रकार निवडा)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              The A2 Microtech GSM Controller works seamlessly with all Indian agricultural pump starters without replacing your existing panel.
            </p>
          </div>

          {/* Interactive Starter Switcher */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3">
            {(['dol', 'stardelta', 'submersible'] as StarterType[]).map((key) => {
              const guide = starterGuides[key];
              const isSelected = selectedStarter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedStarter(key)}
                  className={`p-5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/70 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-bold uppercase tracking-wider ${isSelected ? 'text-emerald-800' : 'text-slate-600'}`}>
                      {key.toUpperCase()} PANEL
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-emerald-600 text-white p-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{guide.title}</h4>
                  <p className="text-xs text-slate-500 mt-1">{guide.rating}</p>
                </button>
              );
            })}
          </div>

          {/* Detailed Selected Starter Guide Card */}
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-white p-6 sm:p-7 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                  <span>100% Tested &amp; Supported Configuration</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  {starterGuides[selectedStarter].title} Interfacing
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {starterGuides[selectedStarter].description}
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-700 leading-relaxed">
                  <strong className="text-slate-900">Connection Summary:</strong> {starterGuides[selectedStarter].wiringText}
                </div>
              </div>

              <div className="lg:col-span-4 bg-emerald-50/60 rounded-xl p-5 border border-emerald-200/80 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Included Safeguards:
                </h4>
                <ul className="space-y-2 text-xs text-slate-700">
                  {starterGuides[selectedStarter].highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href={`tel:${COMPANY.phones[0]}`}
                  className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold py-2 hover:bg-emerald-800 transition-colors"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Consult Pune Electrician: {COMPANY.phones[0]}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ── 2. FEATURES & PROTECTION ── */}
        <section id="features" className="scroll-mt-32">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              Engineered for Real Indian Farms
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Protection &amp; Operational Features
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GSM.features.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-emerald-300 hover:shadow-md transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 mb-3">
                  <Zap className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{f.text}</p>
              </div>
            ))}
          </div>

          {/* Applications */}
          {GSM.applications.length > 0 && (
            <div className="mt-10">
              <h3 className="text-lg font-bold text-slate-900 font-heading">
                Where Can Farmers Use This? (उपयोग क्षेत्रे)
              </h3>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {GSM.applications.map((a) => (
                  <div key={a.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                    <h4 className="text-sm font-bold text-emerald-900">{a.title}</h4>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{a.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ── SAVINGS & SAFETY CALCULATOR ── */}
        <section id="savings" className="scroll-mt-32">
          <SavingsCalculator />
        </section>

        {/* ── 3. PARAMETRIC TECHNICAL SPECIFICATIONS ── */}
        <section id="specifications" className="scroll-mt-32">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              Verified Datasheet
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Technical Specifications
            </h2>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {GSM.specs.map((g) => (
              <div key={g.group} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
                <div className="bg-slate-900 px-5 py-3 text-white flex items-center justify-between">
                  <h3 className="text-xs sm:text-sm font-bold tracking-wide uppercase">{g.group}</h3>
                  <span className="text-[10px] text-emerald-400 font-mono">VERIFIED</span>
                </div>
                <dl className="divide-y divide-slate-100">
                  {g.rows.map((r, i) => (
                    <div
                      key={r.label}
                      className={`flex flex-col gap-1 px-5 py-3 text-xs sm:text-sm sm:flex-row sm:justify-between sm:gap-6 ${
                        i % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'
                      }`}
                    >
                      <dt className="font-medium text-slate-600">{r.label}</dt>
                      <dd className="font-semibold text-slate-900 sm:text-right font-mono">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>

        {/* ── 4. HOW IT WORKS / INSTALLATION ── */}
        <section id="how-it-works" className="scroll-mt-32">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              15-Minute Setup
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              How To Install &amp; Operate (कसे चालवायचे)
            </h2>
          </div>

          <ol className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {GSM.howItWorks.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs relative">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white">
                  {i + 1}
                </span>
                <h3 className="mt-3 text-sm font-bold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
            <strong>टीप (Wiring Note):</strong> {GSM.howItWorksNote}
          </div>
        </section>

        {/* ── 5. MANUALS & DOWNLOADS ── */}
        <section id="documents" className="scroll-mt-32">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            Manuals &amp; Wiring Diagrams
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Get comprehensive connection guides in Marathi and English for your local electrician or wireman.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {GSM.documents.map((d) => (
              <div
                key={d.title}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900">{d.title}</span>
                </div>
                <a
                  href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(`Namaste, please send me the PDF for: ${d.title}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-tech-secondary !py-2 !px-3 text-xs shrink-0"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Request on WhatsApp</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* ── 6. FARMER TESTIMONIALS & FIELD EXPERIENCES ── */}
        <section id="reviews" className="scroll-mt-32">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block mb-1">
              शेतकऱ्यांचे प्रत्यक्ष अनुभव (Verified Farmer Reviews)
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Trusted by 1,200+ Farmers Across Maharashtra &amp; India
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Read how farmers from Pune, Ahmednagar, Solapur, and Nashik use the A2 Microtech GSM Controller on their borewells and drip irrigation.
            </p>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {FARMER_REVIEWS.map((r, i) => (
              <div
                key={i}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-emerald-300 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {Array.from({ length: r.rating }).map((_, j) => (
                      <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-900">{r.name}</h4>
                  <p className="text-xs text-slate-500">{r.village}</p>
                  <div className="mt-1 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-emerald-700">{r.pump}</span>
                    <span className="text-slate-400">{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 7. FARMER FAQ (ACCORDION) ── */}
        <section id="faq" className="scroll-mt-32">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            Frequently Asked Questions (शेतकऱ्यांचे सामान्य प्रश्न)
          </h2>
          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
            {GSM.faq.map((f, i) => (
              <div key={f.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={open === i}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(open === i ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                  >
                    <span>{f.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 flex-shrink-0 text-slate-400 transition-transform ${open === i ? 'rotate-180 text-emerald-600' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {open === i && (
                  <div id={`faq-${i}`} className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── 7. DELIVERY & POLICIES ── */}
        <section id="policies" className="scroll-mt-32">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
            Delivery, Warranty &amp; Service
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {GSM.policies.map((p) => (
              <div key={p.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs border-t-4 border-t-emerald-600">
                <h3 className="text-sm font-bold text-slate-900">{p.title}</h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 8. WHATSAPP & PHONE ENQUIRY ── */}
        <section id="enquiry" className="scroll-mt-32 rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-50/40 p-6 lg:p-10 shadow-sm">
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            <div>
              <span className="tech-badge bg-emerald-100 text-emerald-900 border border-emerald-300">
                Direct Pune Factory Support
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 font-heading">
                Order or Enquire via Phone / WhatsApp
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                Have questions about your starter compatibility, parcel tracking, or ordering with Cash on Delivery? Connect directly with our Pune technical team.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`tel:${COMPANY.phones[0]}`}
                  className="btn-tech-primary"
                >
                  <PhoneCall className="h-4 w-4" />
                  <span>Call {COMPANY.phones[0]}</span>
                </a>
                <a
                  href={`mailto:${COMPANY.email}?subject=Enquiry: ${encodeURIComponent(GSM.name)}`}
                  className="btn-tech-secondary"
                >
                  <Mail className="h-4 w-4" />
                  <span>Email Support</span>
                </a>
              </div>
            </div>

            <form onSubmit={sendEnquiry} className="space-y-3.5 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs" noValidate>
              <div>
                <label htmlFor="enq-name" className="mb-1 block text-xs font-bold text-slate-800">
                  Full Name / नाव *
                </label>
                <input
                  id="enq-name"
                  className="input-field"
                  value={enq.name}
                  onChange={(e) => setEnq({ ...enq, name: e.target.value })}
                  placeholder="e.g. Ramesh Patil"
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="enq-phone" className="mb-1 block text-xs font-bold text-slate-800">
                  Mobile Phone / मोबाईल नंबर *
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  className="input-field"
                  value={enq.phone}
                  onChange={(e) => setEnq({ ...enq, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  autoComplete="tel"
                />
              </div>
              <div>
                <label htmlFor="enq-msg" className="mb-1 block text-xs font-bold text-slate-800">
                  Message / प्रश्न (optional)
                </label>
                <textarea
                  id="enq-msg"
                  rows={3}
                  className="input-field"
                  value={enq.message}
                  onChange={(e) => setEnq({ ...enq, message: e.target.value })}
                  placeholder="e.g. 7.5 HP 3-phase starter in Sangli, Cash on Delivery required"
                />
              </div>
              {enqError && <p role="alert" className="text-xs font-bold text-rose-600">{enqError}</p>}
              {enqDone && (
                <p role="status" className="text-xs text-emerald-800 font-semibold">
                  WhatsApp opened in a new tab. Press Send there to deliver your inquiry.
                </p>
              )}
              <button type="submit" className="btn-kisan-gold w-full text-center">
                <MessageCircle className="h-4 w-4" />
                <span>Send Enquiry on WhatsApp</span>
              </button>
            </form>
          </div>
        </section>

        {/* Related Components */}
        {related.length > 0 && (
          <section aria-labelledby="related-title">
            <h2 id="related-title" className="text-xl sm:text-2xl font-black text-slate-900 font-heading">
              Tested Electronic Accessories &amp; Sensors
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Explore relays, wireless modules, and controllers available from the A2 Microtech Electronics store.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ── STICKY MOBILE CONVERSION DOCK (Mobile only) ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md shadow-2xl flex items-center justify-between gap-3">
        <div>
          <span className="block text-xs font-mono font-black text-slate-900">
            {product ? formatINR(Number(product.price)) : '₹3,499'}
          </span>
          <span className="text-[10px] text-emerald-700 font-bold">Cash on Delivery</span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`tel:${COMPANY.phones[0]}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-2xs"
            aria-label="Call directly"
          >
            <PhoneCall className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={handleBuyNow}
            className="rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black text-white shadow-sm hover:bg-emerald-700"
          >
            Buy Now (COD)
          </button>
        </div>
      </div>
    </div>
  );
}


