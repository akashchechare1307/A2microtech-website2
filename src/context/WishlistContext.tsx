import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface WishlistValue {
  ids: number[];
  has: (id: number) => boolean;
  toggle: (id: number) => void;
}

const WishlistContext = createContext<WishlistValue | undefined>(undefined);
const KEY = 'a2microtech-wishlist';

/** Wishlist is stored in this browser only (no accounts exist in the store). */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<number[]>([]);
  const loadedRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        setIds(JSON.parse(raw) as number[]);
      }
    } catch {
      /* ignore */
    }
    loadedRef.current = true;
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore */
    }
  }, [ids]);

  const value: WishlistValue = {
    ids,
    has: (id) => ids.includes(id),
    toggle: (id) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])),
  };
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
