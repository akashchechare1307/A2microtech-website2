import { useState } from 'react';
import { Cpu } from 'lucide-react';
import { GSM } from '@/content/gsmController';

interface Props {
  /** Preferred image (e.g. from the Supabase product row). */
  src?: string | null;
  alt?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Shows the real GSM Motor Controller photo. Falls back through local files to a clearly
 * labelled placeholder so a generic device is never passed off as the product.
 */
export function GsmImage({ src, alt = GSM.name, className = '', priority = false }: Props) {
  const candidates = [...(src ? [src] : []), ...GSM.imageCandidates];
  const [idx, setIdx] = useState(0);

  if (idx >= candidates.length) {
    return (
      <div
        role="img"
        aria-label={`${GSM.name} photo placeholder`}
        className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center ${className}`}
      >
        <Cpu className="h-10 w-10 text-slate-400" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-700">Product photo needed</p>
        <p className="max-w-[16rem] text-xs text-slate-500">
          Placeholder. Add <code className="rounded bg-slate-200 px-1">public/products/{GSM.imageFilename}</code> to show the real {GSM.name}.
        </p>
      </div>
    );
  }

  const fetchAttrs = priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {};

  return (
    <img
      key={candidates[idx]}
      src={candidates[idx]}
      alt={alt}
      className={`object-contain ${className}`}
      loading={priority ? 'eager' : 'lazy'}
      {...fetchAttrs}
      decoding="async"
      onError={() => setIdx((i) => i + 1)}
    />
  );
}
