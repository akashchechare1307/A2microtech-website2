import type { Product } from '@/types';

export const GSM_PATH = '/gsm-motor-controller';

/** True for the flagship GSM Motor Controller product row (matched by name or slug). */
export function isGsmProduct(p: Pick<Product, 'name' | 'slug'>): boolean {
  return (/gsm/i.test(p.name) && /motor/i.test(p.name)) || /gsm-motor/i.test(p.slug);
}

/** Link target for a product; the flagship gets its dedicated page. */
export function productPath(p: Pick<Product, 'name' | 'slug'>): string {
  return isGsmProduct(p) ? GSM_PATH : `/products/${p.slug}`;
}

/** True for A2 Microtech Electronics division pages (light e-commerce header + announcement bar). */
export function isStoreDivisionRoute(pathname: string): boolean {
  const p = pathname.toLowerCase();
  return (
    p.startsWith('/electronics') ||
    p.startsWith('/store') ||
    p.startsWith('/shop') ||
    p.startsWith('/products') ||
    p.startsWith('/app/search') ||
    p.startsWith('/gsm-motor-controller') ||
    p.startsWith('/wishlist') ||
    p.startsWith('/checkout') ||
    p.startsWith('/order') ||
    p.startsWith('/myorders') ||
    p.startsWith('/request/project/idea') ||
    p.startsWith('/compinfo')
  );
}
