import { createContext } from 'react';
import type { Product } from '@/types';
import { isGsmProduct } from '@/lib/routes';

// Supabase rows synced prior to this Robu pricing rollout should not override bundled Robu prices
// until updated afterwards via /admin or "Apply Robu Prices to Live DB".
const ROBU_PRICE_CUTOFF_MS = Date.parse('2026-12-29T11:16:00.000Z');

export interface AnnouncementConfig {
  enabled: boolean;
  badge: string;
  promoText: string;
  supportNote: string;
}

export interface CorporateHeroConfig {
  badgeText: string;
  headline: string;
  subheadline: string;
}

export interface StoreBannerConfig {
  enabled: boolean;
  text: string;
  ctaLabel: string;
  ctaLink: string;
}

export interface CommerceConfig {
  shippingFee: number;
  freeShippingAbove: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  razorpayEnabled: boolean;
  supportPhone: string;
  whatsappNumber: string;
  supportEmail: string;
  orderAlertEmails?: string;
}

export interface SiteConfig {
  announcement: AnnouncementConfig;
  corporateHero: CorporateHeroConfig;
  storeBanner: StoreBannerConfig;
  commerce: CommerceConfig;
}

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  announcement: {
    enabled: true,
    badge: 'NEW',
    promoText: 'Free shipping on orders above ₹999',
    supportNote: 'Pan-India Technical Support · 24–48h Dispatch',
  },
  corporateHero: {
    badgeText: 'A2 MICROTECH (A2MICROTECH) · TALWADE, PUNE, INDIA',
    headline: 'A2 Microtech — Applied Hardware Engineering & Autonomous Electronics',
    subheadline:
      'Headquartered in Talwade, Pune, A2 Microtech Pvt Ltd (A2Microtech) engineers smart agricultural GSM motor controllers for Indian farmers and operates the A2 Microtech Electronics store supplying 200+ tested development boards, sensors, and robotics modules with pan-India Cash on Delivery.',
  },
  storeBanner: {
    enabled: false,
    text: 'Festive Farmer & Maker Offer: Pan-India Cash on Delivery available on 200+ components and GSM pump controllers!',
    ctaLabel: 'Shop Now',
    ctaLink: '/products',
  },
  commerce: {
    shippingFee: 30,
    freeShippingAbove: 999,
    codEnabled: true,
    upiEnabled: true,
    razorpayEnabled: true,
    supportPhone: '+91 9175702325',
    whatsappNumber: '919175702325',
    supportEmail: 'support@a2microtech.in',
    orderAlertEmails: 'akashchechare9937@gmail.com, avinashghalme8@gmail.com',
  },
};

export interface ProductUpsertInput {
  name: string;
  slug: string;
  category: string;
  subcategory?: string | null;
  brand?: string | null;
  sku?: string | null;
  price: number;
  old_price?: number | null;
  stock: number;
  image?: string | null;
  description?: string | null;
  specifications?: Record<string, string>;
  featured: boolean;
}

export interface StoreConfigContextValue {
  products: Product[];
  gsmProduct: Product;
  siteConfig: SiteConfig;
  dbProductsLoaded: boolean;
  settingsTableMissing: boolean;
  refreshStore: () => Promise<void>;
  findProduct: (slugOrId: string | number) => Product | undefined;
  upsertProduct: (input: ProductUpsertInput) => Promise<{ error: string | null }>;
  deleteProductBySlug: (slug: string) => Promise<{ error: string | null }>;
  syncCatalogToSupabase: (overwriteComponentPrices?: boolean) => Promise<{ error: string | null; count: number }>;
  saveSiteSetting: <K extends keyof SiteConfig>(
    key: K,
    value: SiteConfig[K],
  ) => Promise<{ error: string | null }>;
}

export const StoreConfigContext = createContext<StoreConfigContextValue | undefined>(undefined);

export function mergeCatalogProducts(staticList: Product[], dbRows: Product[]): Product[] {
  if (!dbRows || dbRows.length === 0) return staticList;

  const dbBySlug = new Map<string, Product>();
  for (const row of dbRows) {
    if (row.slug) {
      dbBySlug.set(row.slug.toLowerCase(), row);
    }
  }

  const usedIds = new Set<number>();
  const mergedStatic = staticList.map((item) => {
    usedIds.add(item.id);
    const key = item.slug.toLowerCase();
    const override = dbBySlug.get(key);
    if (!override) return item;

    dbBySlug.delete(key);
    const dbUpdatedMs = override.updated_at ? Date.parse(override.updated_at) : 0;
    const preserveCatalogPrice =
      !isGsmProduct(item) && (!Number.isFinite(dbUpdatedMs) || dbUpdatedMs < ROBU_PRICE_CUTOFF_MS);

    return {
      ...item,
      dbId: override.id,
      name: override.name || item.name,
      category: override.category || item.category,
      subcategory: override.subcategory ?? item.subcategory,
      brand: override.brand ?? item.brand,
      sku: override.sku ?? item.sku,
      price: preserveCatalogPrice ? item.price : Number(override.price),
      old_price: preserveCatalogPrice
        ? item.old_price ?? null
        : override.old_price !== null && override.old_price !== undefined
          ? Number(override.old_price)
          : null,
      stock: Number(override.stock),
      image: override.image ?? item.image,
      description: override.description ?? item.description,
      specifications:
        override.specifications && Object.keys(override.specifications).length > 0
          ? override.specifications
          : item.specifications,
      featured: Boolean(override.featured),
      updated_at: override.updated_at || item.updated_at,
    };
  });

  const extraDbProducts: Product[] = [];
  for (const dbRow of dbBySlug.values()) {
    let safeId = dbRow.id;
    if (usedIds.has(safeId)) {
      safeId = 10000 + dbRow.id;
      while (usedIds.has(safeId)) {
        safeId += 1;
      }
    }
    usedIds.add(safeId);
    extraDbProducts.push({
      ...dbRow,
      id: safeId,
      dbId: dbRow.id,
      price: Number(dbRow.price),
      old_price: dbRow.old_price !== null && dbRow.old_price !== undefined ? Number(dbRow.old_price) : null,
      stock: Number(dbRow.stock),
      specifications: dbRow.specifications || {},
    });
  }

  // Keep flagship GSM first, then live Supabase additions, then full static catalog
  const [gsm, ...restStatic] = mergedStatic;
  return [gsm, ...extraDbProducts, ...restStatic];
}
