import { useState } from 'react';
import { MessageCircle, Phone, Search, X } from 'lucide-react';
import { COMPANY } from '@/lib/company';
import { useCart } from '@/context/CartContext';

export function FloatingHelpWidget({ onOpenSearch }: { onOpenSearch?: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const { cartCount, openCart } = useCart();

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${COMPANY.whatsapp}?text=Namaste%20A2%20Microtech,%20I%20have%20an%20inquiry%20regarding%20products/order.`, '_blank');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5 print:hidden">
      {/* Expanded Quick Options Menu */}
      {isOpen && (
        <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-2xl backdrop-blur-md animate-fade-in-up text-xs font-semibold text-slate-800">
          <button
            type="button"
            onClick={handleWhatsApp}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-emerald-800 hover:bg-emerald-50 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <MessageCircle className="h-4 w-4" />
            </div>
            <span>WhatsApp Chat</span>
          </button>

          <a
            href={`tel:${COMPANY.phones[0]}`}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-blue-800 hover:bg-blue-50 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
              <Phone className="h-4 w-4" />
            </div>
            <span>Call {COMPANY.phones[0]}</span>
          </a>

          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              if (onOpenSearch) {
                onOpenSearch();
              } else {
                window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }));
              }
            }}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Search className="h-4 w-4" />
            </div>
            <span>Quick Search (Ctrl+K)</span>
          </button>

          {cartCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                openCart();
              }}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-emerald-700 hover:bg-emerald-50 transition-colors border-t border-slate-100 pt-2"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">
                {cartCount}
              </div>
              <span>View Cart ({cartCount})</span>
            </button>
          )}
        </div>
      )}

      {/* Main Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-12 w-12 sm:h-auto sm:w-auto sm:px-4 sm:py-3 items-center justify-center gap-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white shadow-xl hover:shadow-2xl transition-all duration-300 border border-slate-700 active:scale-95 group"
        aria-label="Help and Instant Support"
      >
        {isOpen ? (
          <X className="h-5 w-5 text-slate-300" />
        ) : (
          <>
            <div className="relative">
              <MessageCircle className="h-5 w-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <span className="hidden sm:inline text-xs font-bold tracking-wide">
              Help &amp; WhatsApp
            </span>
          </>
        )}
      </button>
    </div>
  );
}
