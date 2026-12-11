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
          ? 'border-slate-700 bg-slate-800/90 text-amber-300 hover:bg-slate-700 hover:border-slate-600'
          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 shadow-2xs'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-300 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 text-slate-700 shrink-0" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
}
