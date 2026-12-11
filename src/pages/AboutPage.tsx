import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  Radio,
  Building,
  Target,
  Compass,
  Wrench,
  Users,
  Handshake,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { CORPORATE, LEADERSHIP } from '@/lib/corporateData';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { usePageMeta } from '@/hooks/usePageMeta';
import { buildBreadcrumbSchema, SITE_URL } from '@/lib/seo';

export function AboutPage() {
  usePageMeta({
    title: `About ${CORPORATE.name} (A2Microtech) — Mission, Co-Founders & Engineering Focus`,
    description:
      'Learn about A2 Microtech Pvt Ltd (A2Microtech), our Talwade Pune engineering center, co-founders Avinash Ghalme and Akash Chechare, GSM farm automation, and A2 Microtech Electronics.',
    canonicalPath: '/about',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'About A2 Microtech Pvt Ltd',
        url: `${SITE_URL}/about`,
        mainEntity: { '@id': `${SITE_URL}/#organization` },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'About A2 Microtech', path: '/about' },
      ]),
    ],
  });

  const storySection = useScrollReveal<HTMLDivElement>();
  const leadershipSection = useScrollReveal<HTMLDivElement>();
  const missionSection = useScrollReveal<HTMLDivElement>();
  const valuesSection = useScrollReveal<HTMLDivElement>();
  const techSection = useScrollReveal<HTMLDivElement>();
  const divisionsSection = useScrollReveal<HTMLDivElement>();
  const partnershipSection = useScrollReveal<HTMLDivElement>();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* ── 1. CORPORATE ABOUT HERO ── */}
      <section className="relative w-full py-14 sm:py-20 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-black dark:via-[#120903] dark:to-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="container-app relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-4">
            <Building className="h-3.5 w-3.5" /> Corporate Profile · A2 Microtech
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            Engineering Technology. Grounded in Real-World Purpose.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {CORPORATE.aboutSummary}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#mission-vision"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-md transition-colors"
            >
              <span>Our Mission & Vision</span>
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              to="/electronics"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-6 py-3 text-xs sm:text-sm font-bold transition-colors"
            >
              <ShoppingBag className="h-4 w-4 text-emerald-600" />
              <span>Visit Electronics Store</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 2. COMPANY OVERVIEW & BACKGROUND ── */}
      <section className="container-app py-16 sm:py-20">
        <div
          ref={storySection.ref}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-12 items-center ${storySection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="lg:col-span-7 space-y-4">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block">
              Origin & Roots
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Built in Pune, Serving Practical Demands Across India
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Based in the industrial manufacturing hub of Talwade, Pimpri-Chinchwad, Pune, <strong>A2 Microtech</strong> was established with a clear engineering premise: technological solutions must solve real operational problems, withstand actual field conditions, and remain accessible to the people who need them.
            </p>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Rather than pursuing abstract concepts, our technical work centers on practical automation:
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 rounded-xl bg-white border border-slate-200 p-4 shadow-2xs">
                <Radio className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    Agricultural Automation & Remote Control
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Designing robust GSM cellular pump controllers so Indian farmers can toggle water pumps safely by mobile call or SMS, eliminating dangerous nighttime travel across fields.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-white border border-slate-200 p-4 shadow-2xs">
                <Cpu className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                    Hardware Supply & Student Project Enablement
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Operating <strong>A2 Microtech Electronics</strong> to provide engineering students, polytechnics, and developers with genuine, pre-tested microcontrollers, sensors, and components with Cash on Delivery across India.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Building className="h-4 w-4 text-blue-600" />
                <span>Verified Corporate Summary</span>
              </h3>
              <dl className="space-y-3 text-xs">
                <div>
                  <dt className="text-slate-400 font-medium">Corporate Entity</dt>
                  <dd className="font-bold text-slate-900">{CORPORATE.legalName}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Operational Base</dt>
                  <dd className="font-bold text-slate-900">
                    {CORPORATE.headquarters.addressLine1}, {CORPORATE.headquarters.city} - {CORPORATE.headquarters.postalCode}, Maharashtra
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Commercial Division</dt>
                  <dd className="font-bold text-emerald-700">A2 Microtech Electronics (E-Commerce)</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Fulfillment Scope</dt>
                  <dd className="font-bold text-slate-900">Pan-India Courier Logistics with Cash on Delivery</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Customer Support</dt>
                  <dd className="font-bold text-slate-900">Direct Phone & WhatsApp (Marathi, Hindi, English)</dd>
                </div>
              </dl>

              {/* Clearly marked placeholder notice */}
              <div className="mt-5 pt-3 border-t border-slate-100 text-[11px] text-slate-400 italic">
                {CORPORATE.placeholders.incorporationNotice}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── 2B. LEADERSHIP & CO-FOUNDERS ── */}
      <section id="leadership" className="py-16 sm:py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-t border-slate-200">
        <div className="container-app">
          <div
            ref={leadershipSection.ref}
            className={`${leadershipSection.isVisible ? 'revealed' : 'reveal'}`}
          >
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-800 mb-3 shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
                <span>Founding Leadership · The Vision Behind A²</span>
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Company Leadership & Co-Founders
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                The name <strong>A² Microtech</strong> represents the synergistic partnership of co-founders{' '}
                <strong className="text-blue-900">Avinash Ghalme</strong> and{' '}
                <strong className="text-emerald-900">Akash Chechare</strong>, uniting practical agricultural hardware engineering with scalable technology distribution.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {LEADERSHIP.map((leader, idx) => (
                <div
                  key={leader.name}
                  className="group relative flex flex-col rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-9 shadow-sm hover:border-blue-400 hover:shadow-xl transition-all duration-500 tilt-card overflow-hidden hover:-translate-y-1.5"
                >
                  {/* Glowing background gradient on hover */}
                  <div
                    className={`absolute -top-24 -right-24 h-48 w-48 rounded-full blur-3xl pointer-events-none transition-opacity duration-500 opacity-20 group-hover:opacity-40 ${
                      idx === 0 ? 'bg-blue-600' : 'bg-emerald-600'
                    }`}
                  />

                  {/* Header with avatar & role badge */}
                  <div className="flex items-start justify-between gap-4 mb-6 relative z-10">
                    <div className="flex items-center gap-4">
                      {/* Stylized Avatar Crest with Animated Ring */}
                      <div className="relative">
                        <div
                          className={`flex h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem] items-center justify-center rounded-2xl font-black text-xl sm:text-2xl text-white shadow-md transition-transform duration-500 group-hover:scale-105 group-hover:rotate-1 ${
                            idx === 0
                              ? 'bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-900'
                              : 'bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900'
                          }`}
                        >
                          {leader.initials}
                        </div>
                        <div
                          className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-black text-white ${
                            idx === 0 ? 'bg-blue-600' : 'bg-emerald-600'
                          }`}
                        >
                          ✓
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-blue-900 transition-colors">
                          {leader.name}
                        </h3>
                        <p className="text-xs sm:text-sm font-bold text-blue-700 mt-0.5">
                          {leader.role}
                        </p>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5">
                          {leader.title}
                        </p>
                      </div>
                    </div>

                    <span className="hidden sm:inline-flex rounded-md bg-slate-100 border border-slate-200 px-2.5 py-1 text-[10px] font-mono font-bold text-slate-600 uppercase">
                      Executive Director
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed relative z-10">
                    {leader.bio}
                  </p>

                  {/* Specializations & Focus */}
                  <div className="mt-6 pt-5 border-t border-slate-100 relative z-10 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Core Leadership Responsibilities
                    </p>
                    <ul className="space-y-2 text-xs text-slate-700">
                      {leader.specialization.map((spec) => (
                        <li key={spec} className="flex items-center gap-2">
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 ${
                              idx === 0 ? 'text-blue-600' : 'text-emerald-600'
                            }`}
                          />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom Verification Ribbon */}
                  <div className="mt-6 pt-4 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-400 relative z-10">
                    <span className="flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                      Verified Co-founder & Director
                    </span>
                    <span className="font-mono text-slate-400">Talwade, Pune</span>
                  </div>
                </div>
              ))}
            </div>

            {/* A² Synergy Note Card */}
            <div className="mt-12 rounded-2xl border border-blue-200/80 bg-blue-50/50 p-6 text-center max-w-2xl mx-auto shadow-2xs">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                <span className="font-bold text-slate-900">The A² Principle:</span>{' '}
                Combining deep technical understanding with ground-level customer support. Both directors remain directly involved in customer consultations, engineering reviews, and quality oversight.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. MISSION AND VISION ── */}
      <section id="mission-vision" className="bg-white py-16 sm:py-20 border-y border-slate-200">
        <div
          ref={missionSection.ref}
          className={`container-app ${missionSection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Guiding Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Mission & Vision
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600">
              Clear commitments that direct our product engineering and business practices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Mission */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700 mb-5">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Our Mission</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {CORPORATE.mission}
              </p>
            </div>

            {/* Vision */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 shadow-2xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 mb-5">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Our Vision</h3>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {CORPORATE.vision}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. CORE VALUES ── */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div
          ref={valuesSection.ref}
          className={`container-app ${valuesSection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Operational Standards
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Core Corporate Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 mb-4">
                <Wrench className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Practical Utility</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                We engineer hardware that works in challenging electrical environments, with simple wiring and direct user value.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 mb-4">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Component Integrity</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Every board and sensor offered through our electronics division is sourced through tested channels to minimize prototype failures.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-purple-700 mb-4">
                <Users className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Accessible Assistance</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Direct phone and WhatsApp support in regional languages ensures farmers and students receive actual technical answers.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 mb-4">
                <Layers className="h-5 w-5" />
              </div>
              <h4 className="text-base font-bold text-slate-900">Modular Evolution</h4>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Building a durable corporate foundation designed to support future business ventures and technical services systematically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5. TECHNOLOGY AND ENGINEERING FOCUS ── */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div
          ref={techSection.ref}
          className={`container-app ${techSection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Engineering Domain
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Technology & Engineering Focus
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              Our engineering work centers on practical embedded systems, cellular telemetry, and auxiliary starter protection designed for Indian field conditions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
              <h4 className="text-base font-bold text-slate-900 mb-2">Cellular Telemetry</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Leveraging resilient GSM/GPRS transceivers to enable two-way remote motor operation via calls and SMS alerts where broadband or Wi-Fi is unavailable.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
              <h4 className="text-base font-bold text-slate-900 mb-2">Phase & Voltage Sensing</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Monitoring 3-phase power line status, single-phasing conditions, and phase sequence errors to protect expensive agricultural motors from coil burnout.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
              <h4 className="text-base font-bold text-slate-900 mb-2">Galvanic Isolation Design</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Utilizing optocouplers, varistor transient suppression, and inductive arc snubbers to protect digital control circuits from 440V AC starter contactor spikes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. BUSINESS DIVISIONS ARCHITECTURE ── */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div
          ref={divisionsSection.ref}
          className={`container-app ${divisionsSection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="max-w-3xl mb-10">
            <span className="text-blue-700 font-bold text-xs uppercase tracking-wider block mb-1">
              Corporate Hierarchy
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Business Divisions Structure
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              A2 Microtech serves as the parent enterprise. Specific commercial operations are managed through dedicated divisions:
            </p>
          </div>

          <div className="space-y-6">
            {/* Division 1: A2 Microtech Electronics */}
            <div className="rounded-2xl border border-emerald-300 bg-white p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    Active Commercial Division
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  A2 Microtech Electronics
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  The dedicated e-commerce storefront of A2 Microtech. Sells 200+ verified electronic components, Arduino, ESP32, sensors, robotics parts, and our flagship GSM Motor Controller with Cash on Delivery across India.
                </p>
                <div className="flex flex-wrap gap-2 pt-2 text-[11px] text-slate-500">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Pan-India Courier</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Cash on Delivery</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-medium">Student BOM Lists</span>
                </div>
              </div>

              <Link
                to="/electronics"
                className="btn-primary !px-6 !py-3 text-xs font-bold shrink-0"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Visit Electronics Store</span>
              </Link>
            </div>

            {/* Division 2: Solutions & Prototyping */}
            <div className="rounded-2xl border border-blue-200 bg-white p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full">
                    Active Engineering Division
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  A2 Microtech Solutions & Prototyping
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Advisory, custom circuit integration, and telemetry prototyping for agriculture, institutions, and student innovators.
                </p>
              </div>

              <Link
                to="/solutions"
                className="btn-secondary !px-6 !py-3 text-xs font-bold shrink-0"
              >
                <span>Explore Solutions</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. PARTNERSHIP & COLLABORATION OPPORTUNITIES ── */}
      <section className="py-16 sm:py-20 bg-white">
        <div
          ref={partnershipSection.ref}
          className={`container-app max-w-4xl ${partnershipSection.isVisible ? 'revealed' : 'reveal'}`}
        >
          <div className="rounded-3xl border border-orange-200 dark:border-orange-900/60 bg-gradient-to-br from-orange-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-orange-950/30 text-slate-900 dark:text-white p-8 sm:p-12 text-center space-y-6 shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-400">
              <Handshake className="h-7 w-7" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Partnership & Collaboration Opportunities
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              We welcome institutional partnerships with polytechnics, engineering colleges, agricultural distribution networks, and hardware developers seeking verified component supplies or customized motor starter interfacing.
            </p>

            <div className="pt-2 flex flex-wrap justify-center items-center gap-4">
              <Link
                to="/contact?inquiry=partnership"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-md transition-colors"
              >
                <span>Inquire About Collaboration</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`mailto:${CORPORATE.contact.primaryEmail}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 px-6 py-3 text-xs sm:text-sm font-bold shadow-xs transition-colors"
              >
                <span>Email Official Office</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
