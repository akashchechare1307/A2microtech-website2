import { Link } from 'react-router-dom';
import { Cpu } from 'lucide-react';
import { useState } from 'react';

export interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  mode?: 'corporate' | 'electronics';
  to?: string;
  showSubtitle?: boolean;
}

export function Logo({
  className = '',
  variant = 'light',
  mode = 'corporate',
  to,
  showSubtitle = true,
}: LogoProps) {
  const [imgError, setImgError] = useState(false);
  const isDark = variant === 'dark';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const subtitleColor = isDark ? 'text-slate-400' : 'text-slate-500';
  
  const linkTarget = to || (mode === 'electronics' ? '/electronics' : '/');

  return (
    <Link
      to={linkTarget}
      className={`flex items-center gap-3 group transition-transform ${className}`}
      aria-label={mode === 'electronics' ? 'A2 Microtech Electronics Store' : 'A2 Microtech Corporate Home'}
    >
      {/* Brand Icon / Logo Image */}
      <div className="relative flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl overflow-hidden border border-slate-700/20 bg-slate-950 p-1 shadow-sm group-hover:scale-105 transition-transform">
        {!imgError ? (
          <img
            src="/a2microtech-logo.jpg"
            alt="A2 Microtech Emblem"
            className="h-full w-full object-contain filter invert contrast-125"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-blue-950 text-blue-400">
            <Cpu className="h-5 w-5" />
          </div>
        )}
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col leading-tight">
        <div className="flex items-baseline gap-1">
          <span className={`text-lg sm:text-xl font-black tracking-tight ${textColor}`}>
            A<sup className="text-xs font-bold -top-1 ml-0.5">2</sup> <span className="font-extrabold tracking-tight">MICROTECH</span>
          </span>
          {mode === 'electronics' && (
            <span className="hidden sm:inline-block rounded-md bg-emerald-100 dark:bg-emerald-950/80 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 ml-1 border border-emerald-300 dark:border-emerald-700/50">
              Electronics
            </span>
          )}
        </div>

        {showSubtitle && (
          <div className="flex items-center gap-1.5 mt-0.5">
            {mode === 'electronics' ? (
              <span className={`text-[10px] sm:text-[11px] font-semibold tracking-wide text-emerald-600 dark:text-emerald-400`}>
                An A2 Microtech business
              </span>
            ) : (
              <span className={`text-[10px] sm:text-[11px] font-medium tracking-wide ${subtitleColor}`}>
                Engineering & Technology
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}

export function LogoCompact() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm border border-slate-800 p-1">
      <img
        src="/a2microtech-logo.jpg"
        alt="A2 Microtech"
        className="h-full w-full object-contain filter invert"
      />
    </div>
  );
}
