import { useContext } from 'react';
import { StoreConfigContext } from '@/lib/storeConfig';

export function useStoreConfig() {
  const ctx = useContext(StoreConfigContext);
  if (!ctx) {
    throw new Error('useStoreConfig must be used within StoreConfigProvider');
  }
  return ctx;
}
