import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Calendar,
  Clock,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { CORPORATE, COMPANY_UPDATES } from '@/lib/corporateData';
import { buildBreadcrumbSchema } from '@/lib/seo';

export function NewsPage() {
  usePageMeta({
    title: `News & Updates — Corporate Announcements | ${CORPORATE.name}`,
    description:
      'Stay informed with official corporate announcements, division updates, and technology releases from A2 Microtech and A2 Microtech Electronics.',
    canonicalPath: '/news',
    jsonLd: buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'News & Updates', path: '/news' },
    ]),
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Corporate Announcement', 'Division Milestone', 'Engineering Release'];

  const filteredUpdates = COMPANY_UPDATES.filter((u) => {
    if (selectedCategory === 'All') return true;
    return u.category === selectedCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero */}
      <section className="relative w-full py-14 sm:py-18 bg-gradient-to-b from-orange-50/80 via-white to-slate-50 dark:from-black dark:via-[#120903] dark:to-slate-950 text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
        <div className="container-app relative z-10 max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 dark:border-orange-500/30 bg-orange-50 dark:bg-orange-950/70 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-orange-700 dark:text-orange-300 mb-4">
            <Bell className="h-3.5 w-3.5" /> Company Announcements
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white leading-tight tracking-tight">
            News & Updates
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            Official announcements, division milestones, and engineering developments from A2 Microtech and A2 Microtech Electronics.
          </p>

          {/* Category Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-orange-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Updates List */}
      <div className="container-app py-16 sm:py-20 max-w-4xl">
        <div className="space-y-8">
          {filteredUpdates.map((item) => (
            <article
              key={item.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs hover:border-blue-300 hover:shadow-md transition-all"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-3">
                <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 border border-blue-200 px-2.5 py-1 text-[11px] font-bold text-blue-800">
                  <Tag className="h-3 w-3" />
                  {item.category}
                </span>
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {item.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.readTime}
                  </span>
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {item.title}
              </h2>

              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                {item.summary}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                <p>{item.content}</p>
              </div>

              {item.category === 'Division Milestone' && (
                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    Explore items mentioned in this update:
                  </span>
                  <Link
                    to="/electronics"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Open Electronics Store</span>
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>

        {/* Newsletter / Contact Prompt */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-100 p-6 text-center">
          <h3 className="text-sm font-bold text-slate-900">
            For Press & Formal Inquiries
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Reach out directly to our corporate communication desk at{' '}
            <a href={`mailto:${CORPORATE.contact.primaryEmail}`} className="text-blue-700 font-bold hover:underline">
              {CORPORATE.contact.primaryEmail}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
