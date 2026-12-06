import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Tag } from 'lucide-react';
import type { PortfolioProject } from '@/lib/corporateData';

export function ProjectCard({ project }: { project: PortfolioProject }) {
  const isFieldDeployed = project.classification === 'Field Deployed Hardware';

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-sm transition-all duration-300 hover:border-slate-300 hover:shadow-lg">
      <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-slate-900">
        <img
          src={project.image}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        
        {/* Classification Badge */}
        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-wide text-white shadow-xs ${
              isFieldDeployed ? 'bg-emerald-600' : 'bg-blue-600'
            }`}
          >
            {project.classification}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 text-[10px] font-semibold text-slate-200">
            {project.category}
          </span>
        </div>

        <div className="absolute bottom-3 left-4 right-4">
          <p className="text-xs font-medium text-slate-300">
            {project.clientContext}
          </p>
          <p className="text-xs font-bold text-emerald-400 mt-0.5">
            Status: {project.statusText}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 leading-snug group-hover:text-blue-900 transition-colors">
          {project.title}
        </h3>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          {project.overview}
        </p>

        {/* Engineering Challenge & Solution */}
        <div className="mt-5 space-y-3 rounded-xl bg-slate-50 border border-slate-100 p-4 text-xs">
          <div>
            <span className="font-bold text-slate-900 block">Engineering Challenge:</span>
            <p className="text-slate-600 mt-0.5 leading-relaxed">{project.problem}</p>
          </div>
          <div className="border-t border-slate-200/60 pt-2.5">
            <span className="font-bold text-slate-900 block">Applied Approach:</span>
            <p className="text-slate-600 mt-0.5 leading-relaxed">{project.engineeringSolution}</p>
          </div>
        </div>

        {/* Key Outcomes */}
        <div className="mt-5 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
            Practical Outcomes & Verification
          </p>
          <ul className="space-y-1.5 text-xs text-slate-700">
            {project.keyOutcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Tech tags */}
        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {project.technologiesUsed.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
              >
                <Tag className="h-2.5 w-2.5 text-slate-400" />
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Action Link */}
        <div className="mt-6 pt-3 border-t border-slate-100">
          {project.isVerifiedRealProduct ? (
            <Link
              to="/gsm-motor-controller"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 px-4 text-xs font-bold shadow-xs transition-colors"
            >
              <span>Explore Deployed GSM Hardware</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              to="/contact?inquiry=project-consultation"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 py-2.5 px-4 text-xs font-bold transition-colors"
            >
              <span>Inquire About Reference Architecture</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
