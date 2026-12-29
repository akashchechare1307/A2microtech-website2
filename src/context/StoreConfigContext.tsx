import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Product } from '@/types';
import { supabase } from '@/lib/supabase';
import { ALL_PRODUCTS } from '@/lib/products';
import { DEFAULT_GSM_PRODUCT } from '@/hooks/useGsmProduct';
import { isGsmProduct } from '@/lib/routes';
import {
  DEFAULT_SITE_CONFIG,
  mergeCatalogProducts,
  StoreConfigContext,
  type ProductUpsertInput,
  type SiteConfig,
} from '@/lib/storeConfig';

export function StoreConfigProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => ALL_PRODUCTS);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => DEFAULT_SITE_CONFIG);
  const [dbProductsLoaded, setDbProductsLoaded] = useState(false);
  const [settingsTableMissing, setSettingsTableMissing] = useState(false);

  const refreshStore = useCallback(async () => {
    try {
      const [prodRes, settingsRes] = await Promise.all([
        supabase.from('products').select('*').order('id', { ascending: true }),
        supabase.from('site_settings').select('key, value'),
      ]);

      if (!prodRes.error && prodRes.data) {
        const dbRows = prodRes.data as Product[];
        setProducts(mergeCatalogProducts(ALL_PRODUCTS, dbRows));
        setDbProductsLoaded(true);
      }

      if (settingsRes.error) {
        if (settingsRes.error.code === 'PGRST205' || settingsRes.error.code === '42P01') {
          setSettingsTableMissing(true);
        }
      } else if (settingsRes.data) {
        setSettingsTableMissing(false);
        const next: SiteConfig = {
          announcement: { ...DEFAULT_SITE_CONFIG.announcement },
          corporateHero: { ...DEFAULT_SITE_CONFIG.corporateHero },
          storeBanner: { ...DEFAULT_SITE_CONFIG.storeBanner },
          commerce: { ...DEFAULT_SITE_CONFIG.commerce },
        };
        for (const row of settingsRes.data as Array<{ key: string; value: Record<string, unknown> }>) {
          if (row.key === 'announcement' && row.value) {
            next.announcement = { ...next.announcement, ...(row.value as Partial<SiteConfig['announcement']>) };
          } else if (row.key === 'corporateHero' && row.value) {
            next.corporateHero = { ...next.corporateHero, ...(row.value as Partial<SiteConfig['corporateHero']>) };
          } else if (row.key === 'storeBanner' && row.value) {
            next.storeBanner = { ...next.storeBanner, ...(row.value as Partial<SiteConfig['storeBanner']>) };
          } else if (row.key === 'commerce' && row.value) {
            next.commerce = { ...next.commerce, ...(row.value as Partial<SiteConfig['commerce']>) };
          }
        }
        setSiteConfig(next);
      }
    } catch {
      // Fall back safely to bundled catalog & defaults
    }
  }, []);

  useEffect(() => {
    void refreshStore();
  }, [refreshStore]);

  const findProduct = useCallback(
    (idOrSlug: string | number): Product | undefined => {
      const str = String(idOrSlug).toLowerCase();
      return products.find(
        (p) =>
          p.slug.toLowerCase() === str ||
          String(p.id) === str ||
          String(p.dbId ?? '') === str ||
          p.originalId === str ||
          (p.sku && p.sku.toLowerCase() === str),
      );
    },
    [products],
  );

  const gsmProduct = useMemo(() => {
    return products.find((p) => isGsmProduct(p)) || DEFAULT_GSM_PRODUCT;
  }, [products]);

  const upsertProduct = async (input: ProductUpsertInput): Promise<{ error: string | null }> => {
    const payload = {
      name: input.name.trim(),
      slug: input.slug.trim(),
      category: input.category.trim() || 'Electronic Components',
      subcategory: input.subcategory?.trim() || input.category.trim(),
      brand: input.brand?.trim() || 'A2 Microtech',
      sku: input.sku?.trim() || null,
      price: Number(input.price),
      old_price: input.old_price !== undefined && input.old_price !== null && Number(input.old_price) > 0
        ? Number(input.old_price)
        : null,
      stock: Math.max(0, Math.floor(Number(input.stock))),
      image: input.image?.trim() || null,
      description: input.description?.trim() || null,
      specifications: input.specifications || {},
      featured: Boolean(input.featured),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('products')
      .upsert(payload, { onConflict: 'slug' });

    if (error) {
      return { error: error.message };
    }

    await refreshStore();
    return { error: null };
  };

  const deleteProductBySlug = async (slug: string): Promise<{ error: string | null }> => {
    const { error } = await supabase.from('products').delete().eq('slug', slug);
    if (error) {
      return { error: error.message };
    }
    await refreshStore();
    return { error: null };
  };

  const syncCatalogToSupabase = async (
    overwriteComponentPrices = false,
  ): Promise<{ error: string | null; count: number }> => {
    const toRow = (p: Product) => ({
      name: p.name,
      slug: p.slug,
      category: p.category,
      subcategory: p.subcategory || p.category,
      brand: p.brand || 'A2 Microtech',
      sku: p.sku || `A2-${p.id}-${p.slug.slice(0, 6).toUpperCase()}`,
      price: Number(p.price),
      old_price: p.old_price ? Number(p.old_price) : null,
      stock: Math.max(0, Math.floor(Number(p.stock))),
      image: p.image || null,
      description: p.description || null,
      specifications: p.specifications || {},
      featured: Boolean(p.featured),
      updated_at: new Date().toISOString(),
    });

    const batchSize = 50;
    let synced = 0;

    if (overwriteComponentPrices) {
      // Preserve existing flagship GSM controller pricing; update all component SKUs to latest catalog prices
      const gsmRows = ALL_PRODUCTS.filter((p) => isGsmProduct(p)).map(toRow);
      if (gsmRows.length > 0) {
        const { error } = await supabase
          .from('products')
          .upsert(gsmRows, { onConflict: 'slug', ignoreDuplicates: true });
        if (error) return { error: error.message, count: synced };
        synced += gsmRows.length;
      }

      const componentRows = ALL_PRODUCTS.filter((p) => !isGsmProduct(p)).map(toRow);
      for (let i = 0; i < componentRows.length; i += batchSize) {
        const chunk = componentRows.slice(i, i + batchSize);
        const { error } = await supabase
          .from('products')
          .upsert(chunk, { onConflict: 'slug' });
        if (error) {
          return { error: error.message, count: synced };
        }
        synced += chunk.length;
      }
    } else {
      const rows = ALL_PRODUCTS.map(toRow);
      for (let i = 0; i < rows.length; i += batchSize) {
        const chunk = rows.slice(i, i + batchSize);
        const { error } = await supabase
          .from('products')
          .upsert(chunk, { onConflict: 'slug', ignoreDuplicates: true });
        if (error) {
          return { error: error.message, count: synced };
        }
        synced += chunk.length;
      }
    }

    await refreshStore();
    return { error: null, count: synced };
  };

  const saveSiteSetting = async <K extends keyof SiteConfig>(
    key: K,
    value: SiteConfig[K],
  ): Promise<{ error: string | null }> => {
    const { error } = await supabase
      .from('site_settings')
      .upsert(
        {
          key,
          value,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'key' },
      );

    if (error) {
      if (error.code === 'PGRST205' || error.code === '42P01') {
        setSettingsTableMissing(true);
      }
      return { error: error.message };
    }

    setSiteConfig((prev) => ({ ...prev, [key]: value }));
    return { error: null };
  };

  return (
    <StoreConfigContext.Provider
      value={{
        products,
        gsmProduct,
        siteConfig,
        dbProductsLoaded,
        settingsTableMissing,
        refreshStore,
        findProduct,
        upsertProduct,
        deleteProductBySlug,
        syncCatalogToSupabase,
        saveSiteSetting,
      }}
    >
      {children}
    </StoreConfigContext.Provider>
  );
}
