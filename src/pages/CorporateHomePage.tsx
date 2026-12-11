import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  ShoppingBag,
  Radio,
  ChevronDown,
  Sparkles,
  PhoneCall,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { FAQ_CORPORATE } from '@/lib/corporateData';
import { COMPANY } from '@/lib/company';
import { GSM_PATH } from '@/lib/routes';
import { buildBreadcrumbSchema, buildFaqSchema } from '@/lib/seo';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { BrandMarquee } from '@/components/BrandMarquee';

export function CorporateHomePage() {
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

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* ── 1. HERO HEADER SECTION ── */}
      <section className="relative bg-gradient-to-b from-blue-50/80 via-white to-slate-50 text-slate-900 pt-14 pb-14 sm:pt-20 sm:pb-20 text-center border-b border-slate-200">
        <div className="container-app relative z-10 max-w-4xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-mono font-semibold text-blue-700">
            <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
            <span>{corporateHero.badgeText}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 font-heading leading-[1.08]">
            {corporateHero.headline}
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto font-normal">
            {corporateHero.subheadline}
          </p>

          {/* Primary Action CTAs */}
          <div className="pt-3 flex flex-wrap justify-center items-center gap-3.5">
            <Link
              to="/electronics"
              className="btn-tech-primary py-3.5 px-6 font-black text-xs sm:text-sm flex items-center gap-2"
            >
              <ShoppingBag className="h-4 w-4 text-blue-100" />
              <span>Explore Electronics Store</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to={GSM_PATH}
              className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-700 px-5 py-3.5 text-xs sm:text-sm font-bold shadow-xs transition-all hover:-translate-y-0.5"
            >
              <Radio className="h-4 w-4 text-blue-600" />
              <span>GSM Motor Controller</span>
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-5 py-3.5 text-xs sm:text-sm font-bold shadow-xs transition-all"
            >
              <span>About A2 Microtech</span>
            </Link>
          </div>
        </div>
      </section>

      <BrandMarquee />

      {/* ── 2. METRICS STRIP: CONCISE PROOF POINTS ── */}
      <section className="border-b border-slate-200 bg-white py-8">
        <div className="container-app">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">200+</p>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                Tested Components
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 font-mono">1,200+</p>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                Automated Farm Pumps
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-blue-700 font-mono">24–48h</p>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                Pune Fast Dispatch
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-amber-600 font-mono">100%</p>
              <p className="text-xs text-slate-600 font-semibold uppercase tracking-wider">
                Cash on Delivery (COD)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. THREE CORE PILLARS: PUNCHY & HIGH-IMPACT ── */}
      <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="container-app">
          <div className="max-w-2xl mb-9 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-1">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Built for Farmers, Engineers &amp; Makers
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              From field-ready pump automation to certified development boards and custom prototyping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: GSM Agricultural Automation */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-emerald-400 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-4 group-hover:scale-105 transition-transform">
                  <Radio className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  Flagship Product
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900">
                  GSM Motor Controller
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Operate 1 HP to 25 HP water pump starters from any mobile phone by call or SMS. 100% no Wi-Fi or internet needed. Compatible with DOL, Star-Delta, and Submersible panels.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to={GSM_PATH}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>Explore GSM Controller</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 2: Electronics E-Commerce */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-blue-400 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-4 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-blue-700 font-bold bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                  Commercial Division
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900">
                  Electronics Store (200+ Parts)
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Genuine microcontrollers (Arduino, ESP32), sensor modules, relay drivers, displays, passives, and robotics kits with same-day dispatch and Cash on Delivery across India.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to="/electronics"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:text-blue-800"
                >
                  <span>Visit Electronics Store</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 3: Applied Engineering & Prototyping */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-amber-400 hover:shadow-lg transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-4 group-hover:scale-105 transition-transform">
                  <Cpu className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 font-bold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                  Engineering R&amp;D
                </span>
                <h3 className="mt-3 text-lg font-black text-slate-900">
                  Custom Prototyping &amp; Projects
                </h3>
                <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                  Support for engineering student major projects, IoT prototypes, custom PCB layouts, and industrial automation. WhatsApp guidance and component sourcing in Pune.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <Link
                  to="/request/project/idea"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 hover:text-amber-800"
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
      <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="container-app max-w-3xl">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block mb-1">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-heading">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
            {FAQ_CORPORATE.slice(0, 4).map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  aria-expanded={openFaq === i}
                  aria-controls={`home-faq-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${openFaq === i ? 'rotate-180 text-blue-600' : ''
                      }`}
                  />
                </button>
                {openFaq === i && (
                  <div id={`home-faq-${i}`} className="px-5 pb-5 pt-2 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CLEAN BOTTOM CTA ── */}
      <section className="py-12 sm:py-16 bg-gradient-to-br from-blue-50 via-white to-slate-50 text-slate-900 text-center">
        <div className="container-app max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-semibold text-blue-700 border border-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            <span>Ready to Build or Automate?</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 font-heading">
            Equip Your Farm or Project with Tested Hardware
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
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
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 px-5 py-3 text-xs sm:text-sm font-bold shadow-xs transition-colors"
            >
              <PhoneCall className="h-4 w-4 text-emerald-600" />
              <span>Direct WhatsApp Support</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
