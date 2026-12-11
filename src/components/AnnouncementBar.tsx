import { Truck, Phone, MessageCircle, CreditCard, Radio } from 'lucide-react';
import { useStoreConfig } from '@/hooks/useStoreConfig';

export function AnnouncementBar() {
  const { siteConfig } = useStoreConfig();
  const { announcement, commerce } = siteConfig;

  if (!announcement.enabled) return null;

  return (
    <div className="bg-orange-600 text-orange-50 text-xs border-b border-orange-700 overflow-hidden">
      <div className="container-app flex min-h-9 items-center justify-between gap-4 py-1.5">
        {/* Ticker marquee */}
        <div className="flex items-center gap-3 sm:gap-4 overflow-hidden flex-1 min-w-0">
          <div className="flex items-center gap-1.5 bg-white text-orange-700 rounded px-2 py-0.5 font-extrabold uppercase tracking-wider text-[11px] shrink-0 shadow-2xs">
            <span className="flex h-2 w-2 rounded-full bg-orange-600 animate-pulse" />
            {announcement.badge}
          </div>

          <div className="relative w-full overflow-hidden whitespace-nowrap">
            <div className="inline-flex w-max items-center gap-8 animate-marquee pause-hover text-[11px] font-medium text-orange-100">
              <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                <Truck className="h-3.5 w-3.5 text-amber-200" />
                {announcement.promoText} · Cash on Delivery (COD) Available
              </span>
              <span className="text-orange-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-amber-100 font-semibold">
                <Radio className="h-3.5 w-3.5 text-amber-200" />
                GSM Motor Controller: Start &amp; Stop Irrigation Pumps from Any Phone
              </span>
              <span className="text-orange-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-white">
                <CreditCard className="h-3.5 w-3.5 text-orange-200" />
                All Prices in Indian Rupees (₹) · {announcement.supportNote}
              </span>
              <span className="text-orange-300">•</span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-orange-200" />
                Help on Call &amp; WhatsApp: {commerce.supportPhone}
              </span>
              <span className="text-orange-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                <Truck className="h-3.5 w-3.5 text-amber-200" />
                {announcement.promoText} · Cash on Delivery (COD) Available
              </span>
              <span className="text-orange-300">•</span>
              <span className="inline-flex items-center gap-1.5 text-amber-100 font-semibold pr-8">
                <Radio className="h-3.5 w-3.5 text-amber-200" />
                GSM Motor Controller: Start &amp; Stop Irrigation Pumps from Any Phone
              </span>
            </div>
          </div>
        </div>

        {/* Right contact quick-links */}
        <div className="hidden md:flex items-center gap-3 text-[11px] font-semibold shrink-0 whitespace-nowrap">
          <a
            href={`tel:${commerce.supportPhone.replace(/\s/g, '')}`}
            className="flex items-center gap-1.5 text-orange-100 hover:text-white transition-colors"
          >
            <Phone className="h-3 w-3 text-amber-200" />
            <span>Call: {commerce.supportPhone}</span>
          </a>
          <span className="text-orange-400">|</span>
          <a
            href={`https://wa.me/${commerce.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded bg-white text-orange-700 hover:bg-orange-50 px-2.5 py-0.5 font-bold transition-colors"
          >
            <MessageCircle className="h-3 w-3 text-orange-600" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
