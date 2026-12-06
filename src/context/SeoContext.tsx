import type { ReactNode } from 'react';
import { SeoHeadContext, type SeoCollector } from '@/lib/seoContext';

export function SeoProvider({
  collector,
  children,
}: {
  collector: SeoCollector;
  children: ReactNode;
}) {
  return <SeoHeadContext.Provider value={collector}>{children}</SeoHeadContext.Provider>;
}
