import { Truck, Phone, MessageCircle, CreditCard, Radio } from 'lucide-react';
import { useStoreConfig } from '@/hooks/useStoreConfig';

export function AnnouncementBar() {
  const { siteConfig } = useStoreConfig();
  const { announcement, commerce } = siteConfig;

  if (!announcement.enabled) return null;

  return (
    <div className="bg-emerald-800 text-emerald-50 text-xs border-b border-emerald-900 overflow-hidden">
      <div className="container-app flex min-h-9 items-center justify-between gap-4 py-1.5">
        {/* Ticker marquee */}
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden flex-1 min-w-0">
          <div className="flex items-center gap-1.5 bg-emerald-900/60 rounded px-2 py-0.5 text-amber-300 font-bold uppercase tracking-wider text-[11px] shrink-0">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            {announcement.badge}
          </div>

          <div className="relative w-full overflow-hidden whitespace-nowrap">
            <div className="inline-flex items-center gap-8 animate-marquee pause-hover text-[11px] font-medium text-emerald-100">
              <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                <Truck className="h-3.5 w-3.5 text-amber-300" />
                {announcement.promoText} · Cash on Delivery (COD) Available
              </span>
              <span className="text-emerald-500">•</span>
              <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
                <Radio className="h-3.5 w-3.5 text-amber-300" />
                GSM Motor Controller: Mobile वरून शेतीचा पंप सुरू/बंद करा
              </span>
              <span className="text-emerald-500">•</span>
              <span className="inline-flex items-center gap-1.5 text-white">
                <CreditCard className="h-3.5 w-3.5 text-emerald-300" />
                All Prices in Indian Rupees (₹) · {announcement.supportNote}
              </span>
              <span className="text-emerald-500">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-emerald-300" />
                Help on Call &amp; WhatsApp: {commerce.supportPhone}
              </span>
              <span className="text-emerald-500">•</span>
              {/* Loop repetition */}
              <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                <Truck className="h-3.5 w-3.5 text-amber-300" />
                {announcement.promoText} · Cash on Delivery (COD) Available
              </span>
              <span className="text-emerald-500">•</span>
              <span className="inline-flex items-center gap-1.5 text-amber-200 font-semibold">
                <Radio className="h-3.5 w-3.5 text-amber-300" />
                GSM Motor Controller: Mobile वरून शेतीचा पंप सुरू/बंद करा
              </span>
            </div>
          </div>
        </div>

        {/* Right contact quick-links */}
        <div className="hidden md:flex items-center gap-3 text-[11px] font-semibold shrink-0 whitespace-nowrap">
          <a
            href={`tel:${commerce.supportPhone.replace(/\s/g, '')}`}
            className="flex items-center gap-1.5 text-emerald-100 hover:text-white transition-colors"
          >
            <Phone className="h-3 w-3 text-amber-300" />
            <span>Call: {commerce.supportPhone}</span>
          </a>
          <span className="text-emerald-600">|</span>
          <a
            href={`https://wa.me/${commerce.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded bg-emerald-700 hover:bg-emerald-600 px-2 py-0.5 text-white transition-colors"
          >
            <MessageCircle className="h-3 w-3 text-emerald-200" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
