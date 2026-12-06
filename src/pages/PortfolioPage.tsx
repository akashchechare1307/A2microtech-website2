import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Cpu, ShieldCheck } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { CORPORATE, PORTFOLIO_PROJECTS } from '@/lib/corporateData';
import { ProjectCard } from '@/components/ProjectCard';
import { buildBreadcrumbSchema } from '@/lib/seo';

export function PortfolioPage() {
  usePageMeta({
    title: `Projects & Portfolio — Practical Engineering Implementations | ${CORPORATE.name}`,
    description:
      'Review engineering case studies, field applications, and reference designs from A2 Microtech, including the GSM Agricultural Motor Controller.',
    canonicalPath: '/portfolio',
    jsonLd: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Projects & Portfolio', path: '/portfolio' },
    ]),
  });

  const [activeFilter, setActiveFilter] = useState<'all' | 'field' | 'prototype'>('all');

  const filteredProjects = PORTFOLIO_PROJECTS.filter((p) => {
    if (activeFilter === 'field') return p.classification === 'Field Deployed Hardware' || p.isVerifiedRealProduct;
    if (activeFilter === 'prototype') return !p.isVerifiedRealProduct;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="relative w-full py-16 sm:py-20 bg-gradient-to-b from-[#081322] via-[#0d1e38] to-[#122849] text-white border-b border-slate-800">
        <div className="container-app relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-300 mb-4">
            <Cpu className="h-3.5 w-3.5" /> Engineering Showcase
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight tracking-tight">
            Projects & Portfolio
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            A transparent overview of practical hardware engineering, rural automation deployments, and prototyping architectures from A2 Microtech.
          </p>

          {/* Filters */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveFilter('all')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All Projects & References ({PORTFOLIO_PROJECTS.length})
            </button>
            <button
              onClick={() => setActiveFilter('field')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeFilter === 'field'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Field Deployed Hardware
            </button>
            <button
              onClick={() => setActiveFilter('prototype')}
              className={`rounded-xl px-5 py-2.5 text-xs font-bold transition-all ${
                activeFilter === 'prototype'
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Reference Concepts & Architectures
            </button>
          </div>
        </div>
      </section>

      {/* Main Grid */}
      <div className="container-app py-16 sm:py-20 space-y-12">
        {/* Verification Transparency Notice */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-xs text-slate-600 flex items-start gap-3 shadow-2xs">
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-slate-900">Engineering Transparency Notice:</span>{' '}
            Projects marked as <strong>Field Deployed Hardware</strong> represent commercial hardware actively produced and delivered by A2 Microtech. Items designated as <strong>Reference Concepts & Architectures</strong> are engineering blueprints provided for demonstration and student reference.
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {/* CTA to submit project idea */}
        <div className="rounded-3xl border border-slate-200 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-white">
              Have an Engineering Requirement or Student Idea?
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-xl">
              Submit your circuit requirements, institutional component list, or agricultural concept to our engineering team in Pune.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/request/project/idea"
              className="btn-primary !py-3 !px-5 text-xs font-bold"
            >
              Submit Project Requirement →
            </Link>
            <Link
              to="/contact?inquiry=consultation"
              className="btn-secondary !py-3 !px-5 text-xs font-bold !bg-white/10 !border-white/30 !text-white hover:!bg-white/20"
            >
              Contact Office
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
