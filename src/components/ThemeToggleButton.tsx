import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';

interface ThemeToggleButtonProps {
  showLabel?: boolean;
  className?: string;
}

/**
 * Accessible Dark / Light theme switch button.
 */
export function ThemeToggleButton({
  showLabel = false,
  className = '',
}: ThemeToggleButtonProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border px-2.5 sm:px-3 py-2 text-xs font-bold transition-all shrink-0 ${
        isDark
          ? 'border-orange-500/40 bg-slate-800/90 text-orange-300 hover:bg-slate-700 hover:border-orange-400'
          : 'border-orange-200 bg-white text-slate-800 hover:border-orange-500 hover:bg-orange-50 hover:text-orange-700 shadow-2xs'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-orange-400 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 text-orange-600 shrink-0" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
}
