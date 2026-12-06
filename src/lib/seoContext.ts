import { createContext } from 'react';
import type { PageMetaOptions } from './seo';

export interface SeoCollector {
  meta: PageMetaOptions | null;
}

export const SeoHeadContext = createContext<SeoCollector | null>(null);
