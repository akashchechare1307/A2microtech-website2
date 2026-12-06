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

export function CorporateHomePage() {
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
    <div className="min-h-screen bg-black text-slate-100">
      {/* ── 1. HERO HEADER SECTION ── */}
      <section className="relative bg-black text-white pt-16 pb-16 sm:pt-24 sm:pb-24 text-center border-b border-slate-800 tech-grid-dots-dark">
        <div className="container-app relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-950/70 px-4 py-1.5 text-xs font-mono font-semibold text-blue-300 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>A2 MICROTECH (A2MICROTECH) · TALWADE, PUNE, INDIA</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white font-heading leading-[1.08]">
            A2 Microtech — Applied Hardware Engineering &amp; Autonomous Electronics
          </h1>

          <p className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto font-normal">
            Headquartered in Talwade, Pune, <strong>A2 Microtech Pvt Ltd</strong> (<strong>A2Microtech</strong>) engineers smart agricultural GSM motor controllers for Indian farmers and operates the <strong>A2 Microtech Electronics</strong> store supplying 200+ tested development boards, sensors, and robotics modules with pan-India Cash on Delivery.
          </p>

          {/* Primary Action CTAs */}
          <div className="pt-4 flex flex-wrap justify-center items-center gap-3.5">
            <Link
              to="/electronics"
              className="btn-tech-primary py-3.5 px-6 font-black text-xs sm:text-sm flex items-center gap-2"
            >
              <ShoppingBag className="h-4 w-4 text-emerald-300" />
              <span>Explore Electronics Store</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to={GSM_PATH}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 px-5 py-3.5 text-xs sm:text-sm font-bold transition-all hover:-translate-y-0.5"
            >
              <Radio className="h-4 w-4 text-emerald-400" />
              <span>GSM Controller (शेतकरी)</span>
            </Link>

            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-200 px-5 py-3.5 text-xs sm:text-sm font-bold transition-all"
            >
              <span>About A2 Microtech</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. METRICS STRIP: CONCISE PROOF POINTS ── */}
      <section className="border-b border-slate-800 bg-[#070d18] py-8">
        <div className="container-app">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-white font-mono">200+</p>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Tested Components
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">1,200+</p>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Automated Farm Pumps
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">24–48h</p>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Pune Fast Dispatch
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">100%</p>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                Cash on Delivery (COD)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. THREE CORE PILLARS: PUNCHY & HIGH-IMPACT ── */}
      <section className="py-14 sm:py-20 bg-slate-900 border-b border-slate-800">
        <div className="container-app">
          <div className="max-w-2xl mb-10 text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 block mb-1">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading">
              Built for Farmers, Engineers &amp; Makers
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              From field-ready pump automation to certified development boards and custom prototyping.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1: GSM Agricultural Automation */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 flex flex-col justify-between hover:border-emerald-500/50 hover:shadow-xl transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 mb-4 group-hover:scale-105 transition-transform">
                  <Radio className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                  Flagship Product
                </span>
                <h3 className="mt-3 text-lg font-black text-white">
                  GSM Motor Controller
                </h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Operate 1 HP to 25 HP water pump starters from any mobile phone by call or SMS. 100% no Wi-Fi or internet needed. Compatible with DOL, Star-Delta, and Submersible panels.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <Link
                  to={GSM_PATH}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300"
                >
                  <span>Explore GSM Controller</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 2: Electronics E-Commerce */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 flex flex-col justify-between hover:border-blue-500/50 hover:shadow-xl transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 mb-4 group-hover:scale-105 transition-transform">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-blue-400 font-bold bg-blue-950 px-2.5 py-0.5 rounded-full border border-blue-500/30">
                  Commercial Division
                </span>
                <h3 className="mt-3 text-lg font-black text-white">
                  Electronics Store (200+ Parts)
                </h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Genuine microcontrollers (Arduino, ESP32), sensor modules, relay drivers, displays, passives, and robotics kits with same-day dispatch and Cash on Delivery across India.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <Link
                  to="/electronics"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300"
                >
                  <span>Visit Electronics Store</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Pillar 3: Applied Engineering & Prototyping */}
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-6 flex flex-col justify-between hover:border-amber-500/50 hover:shadow-xl transition-all duration-300 group">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-400 mb-4 group-hover:scale-105 transition-transform">
                  <Cpu className="h-6 w-6" />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold bg-amber-950 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                  Engineering R&amp;D
                </span>
                <h3 className="mt-3 text-lg font-black text-white">
                  Custom Prototyping &amp; Projects
                </h3>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                  Support for engineering student major projects, IoT prototypes, custom PCB layouts, and industrial automation. WhatsApp guidance and component sourcing in Pune.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80">
                <Link
                  to="/request/project/idea"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 hover:text-amber-300"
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
      <section className="py-14 sm:py-16 bg-[#070d18] border-b border-slate-800">
        <div className="container-app max-w-3xl">
          <div className="text-center mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 block mb-1">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white font-heading">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-800 rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            {FAQ_CORPORATE.slice(0, 4).map((f, i) => (
              <div key={f.q}>
                <button
                  type="button"
                  aria-expanded={openFaq === i}
                  aria-controls={`home-faq-${i}`}
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left text-xs sm:text-sm font-bold text-white hover:bg-slate-800/60 transition-colors"
                >
                  <span>{f.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                      openFaq === i ? 'rotate-180 text-blue-400' : ''
                    }`}
                  />
                </button>
                {openFaq === i && (
                  <div id={`home-faq-${i}`} className="px-5 pb-5 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60 bg-slate-950/40">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. CLEAN BOTTOM CTA ── */}
      <section className="py-14 sm:py-16 bg-gradient-to-br from-slate-950 via-[#0a162b] to-slate-950 text-white text-center">
        <div className="container-app max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-3.5 py-1 text-xs font-semibold text-blue-300 border border-blue-500/40">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <span>Ready to Build or Automate?</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white font-heading">
            Equip Your Farm or Project with Tested Hardware
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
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
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-white px-5 py-3 text-xs sm:text-sm font-bold transition-colors"
            >
              <PhoneCall className="h-4 w-4 text-emerald-400" />
              <span>Direct WhatsApp Support</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
