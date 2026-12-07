import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/types';

export const DEFAULT_GSM_PRODUCT: Product = {
  id: 1000,
  name: 'A2 Microtech GSM Smart Motor Controller',
  slug: 'gsm-motor-controller',
  description:
    'Smart remote GSM mobile controller for agricultural water pumps and motors. Start and stop your 3-phase or single-phase motor from anywhere in India via missed call or SMS without internet.',
  price: 3499,
  old_price: 4499,
  stock: 15,
  category: 'Motors',
  subcategory: 'Agricultural Automation',
  brand: 'A2 Microtech',
  sku: 'AM-GSM-3P',
  image: '/products/gsm-motor-controller.jpg',
  featured: true,
  specifications: {
    'Operating Voltage': '220V - 440V AC (Single / 3-Phase 50Hz)',
    'Supported Starters': 'DOL, Star-Delta, and Submersible Panels',
    'SIM Requirement': 'Any standard cellular SIM (Airtel, Jio, Vi, BSNL)',
    'Antenna': 'High-gain brass antenna with 3m magnetic extension cable',
    'Control Method': 'Missed Call DTMF / Two-way SMS Confirmation',
    'Enclosure': 'IP65 Weatherproof Industrial Casing',
    'Warranty': '1 Year Replacement Warranty by A2 Microtech Pune',
  },
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

/** Looks up the real GSM Motor Controller row in Supabase. Falls back to default A2 Microtech GSM product. */
export function useGsmProduct() {
  const [product, setProduct] = useState<Product | null>(DEFAULT_GSM_PRODUCT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data, error: err } = await supabase
          .from('products')
          .select('*')
          .or('slug.ilike.%gsm-motor%,name.ilike.%gsm%motor%')
          .limit(1);
        if (cancelled) return;
        if (err) setError(true);
        if (data && data.length > 0) {
          setProduct(data[0] as Product);
        } else {
          setProduct(DEFAULT_GSM_PRODUCT);
        }
      } catch {
        if (!cancelled) setProduct(DEFAULT_GSM_PRODUCT);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { product, loading, error };
}

