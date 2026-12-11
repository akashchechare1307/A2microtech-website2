import { Link } from 'react-router-dom';

interface BrandEntry {
  name: string;
  subtitle: string;
  query: string;
  logo: JSX.Element;
}

const BRAND_LOGOS: BrandEntry[] = [
  {
    name: 'Arduino',
    subtitle: 'Microcontroller Boards',
    query: 'Arduino',
    logo: (
      <svg viewBox="0 0 120 40" className="h-7 w-auto" aria-label="Arduino">
        <path
          d="M36 20c0-5.5 4.5-10 10-10 4.8 0 8.8 3.2 14 10 5.2-6.8 9.2-10 14-10 5.5 0 10 4.5 10 10s-4.5 10-10 10c-4.8 0-8.8-3.2-14-10-5.2 6.8-9.2 10-14 10-5.5 0-10-4.5-10-10Z"
          fill="none"
          stroke="#00979D"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <line x1="42" y1="20" x2="50" y2="20" stroke="#00979D" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="70" y1="20" x2="78" y2="20" stroke="#00979D" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="74" y1="16" x2="74" y2="24" stroke="#00979D" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: 'Raspberry Pi',
    subtitle: 'Single Board Computers',
    query: 'Raspberry',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="Raspberry Pi">
        <path d="M14 9c2.5-3 5-3 6-1 1-2 3.5-2 6 1-2 2.5-4.5 3-6 2-1.5 1-4 .5-6-2Z" fill="#6CC04A" />
        <circle cx="20" cy="23" r="10.5" fill="#C51A4A" />
        <circle cx="15.5" cy="20" r="2.1" fill="#F8B4C6" opacity="0.45" />
        <circle cx="24.5" cy="20" r="2.1" fill="#F8B4C6" opacity="0.45" />
        <circle cx="20" cy="24.5" r="2.2" fill="#F8B4C6" opacity="0.45" />
        <circle cx="16.5" cy="28" r="1.9" fill="#F8B4C6" opacity="0.45" />
        <circle cx="23.5" cy="28" r="1.9" fill="#F8B4C6" opacity="0.45" />
      </svg>
    ),
  },
  {
    name: 'Espressif',
    subtitle: 'ESP32 & Wi-Fi SoCs',
    query: 'ESP32',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="Espressif">
        <circle cx="20" cy="20" r="16" fill="#E7352C" />
        <path
          d="M11 26c1.5-8 8-13 16-13M15 27c1-5 5-8 10-8M19.5 27c.5-2.2 2.2-3.5 4.5-3.5"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'STMicroelectronics',
    subtitle: 'STM32 Microcontrollers',
    query: 'STM',
    logo: (
      <svg viewBox="0 0 56 36" className="h-7 w-auto" aria-label="STMicroelectronics">
        <rect x="2" y="3" width="52" height="30" rx="6" fill="#03234B" />
        <path
          d="M22 12h-8c-2 0-3 1-3 2.5s1 2.2 3 2.7l3.2.8c2.2.5 3.3 1.4 3.3 3.2 0 2-1.6 3.3-4.2 3.3H10M29 12h14m-7 0v12.5"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Texas Instruments',
    subtitle: 'Power ICs & Op-Amps',
    query: 'LM',
    logo: (
      <svg viewBox="0 0 44 36" className="h-7 w-auto" aria-label="Texas Instruments">
        <path
          d="M6 7h28l-3 10h-5l4 11-9-4-6 5v-7l-9-5 5-4-5-6Z"
          fill="#CC0000"
        />
        <text x="15" y="21" fontSize="9.5" fontWeight="900" fill="#FFFFFF" fontFamily="sans-serif">
          TI
        </text>
      </svg>
    ),
  },
  {
    name: 'A2 Microtech',
    subtitle: 'GSM & Automation Systems',
    query: 'GSM',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="A2 Microtech">
        <rect x="3" y="3" width="34" height="34" rx="9" fill="#0F172A" />
        <path
          d="M11 27L16.5 13h2L24 27M13.2 22h8.6"
          fill="none"
          stroke="#60A5FA"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="24" y="18" fontSize="9" fontWeight="900" fill="#FBBF24" fontFamily="sans-serif">
          2
        </text>
      </svg>
    ),
  },
  {
    name: 'Bosch Sensortec',
    subtitle: 'MEMS & Environmental Sensors',
    query: 'Sensor',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="Bosch">
        <circle cx="20" cy="20" r="15" fill="none" stroke="#334155" strokeWidth="2.8" />
        <circle cx="20" cy="20" r="9" fill="none" stroke="#E11D48" strokeWidth="2.6" />
        <line x1="11" y1="20" x2="15" y2="20" stroke="#334155" strokeWidth="2.6" />
        <line x1="25" y1="20" x2="29" y2="20" stroke="#334155" strokeWidth="2.6" />
      </svg>
    ),
  },
  {
    name: 'Microchip',
    subtitle: 'AVR, PIC & Memory Chips',
    query: 'PIC',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="Microchip">
        <circle cx="20" cy="20" r="15" fill="#EE1C25" />
        <path
          d="M11 26l4.5-12 4.5 7 4.5-7L29 26"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'Waveshare',
    subtitle: 'Displays & Hat Modules',
    query: 'Display',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="Waveshare">
        <rect x="4" y="6" width="32" height="28" rx="7" fill="#0284C7" />
        <path
          d="M9 19c3-4 6 4 9 0s6 4 9 0 4 2 4 2M9 25c3-4 6 4 9 0s6 4 9 0"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    name: 'DFRobot',
    subtitle: 'Robotics & Maker Modules',
    query: 'Motor',
    logo: (
      <svg viewBox="0 0 40 40" className="h-7 w-7" aria-label="DFRobot">
        <rect x="5" y="10" width="30" height="21" rx="6" fill="#FF6B00" />
        <circle cx="14" cy="20" r="3" fill="#FFFFFF" />
        <circle cx="26" cy="20" r="3" fill="#FFFFFF" />
        <rect x="17" y="5" width="6" height="5" rx="1.5" fill="#0F172A" />
      </svg>
    ),
  },
];

function BrandTrack() {
  return (
    <div className="flex items-center gap-4 pr-4 shrink-0">
      {BRAND_LOGOS.map((brand) => (
        <Link
          key={brand.name}
          to={`/products?q=${encodeURIComponent(brand.query)}`}
          className="group flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 shadow-2xs transition-all duration-300 hover:border-orange-500 hover:shadow-md hover:-translate-y-0.5 shrink-0"
        >
          <div className="flex h-9 w-12 items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
            {brand.logo}
          </div>
          <div className="text-left">
            <p className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-slate-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
              {brand.name}
            </p>
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">{brand.subtitle}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function BrandMarquee({ dark = false }: { dark?: boolean }) {
  return (
    <section
      className={`relative overflow-hidden border-y ${
        dark
          ? 'bg-[#070d18] border-slate-800 py-7'
          : 'bg-white border-slate-200 py-6'
      }`}
    >
      <div className="container-app mb-4 flex items-center justify-between gap-4">
        <p
          className={`text-[11px] font-bold uppercase tracking-widest ${
            dark ? 'text-orange-400' : 'text-slate-500'
          }`}
        >
          Global Silicon &amp; Robotics Brands We Stock
        </p>
        <Link
          to="/products"
          className={`text-[11px] font-bold hover:underline ${
            dark ? 'text-slate-300 hover:text-white' : 'text-orange-600'
          }`}
        >
          Explore All Brands →
        </Link>
      </div>

      {/* Seamless 2-track marquee container with soft edge fades */}
      <div className="relative w-full overflow-hidden">
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r ${
            dark ? 'from-[#070d18] to-transparent' : 'from-white to-transparent'
          }`}
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l ${
            dark ? 'from-[#070d18] to-transparent' : 'from-white to-transparent'
          }`}
        />

        <div className="flex w-max animate-marquee pause-hover">
          <BrandTrack />
          <BrandTrack />
        </div>
      </div>
    </section>
  );
}
