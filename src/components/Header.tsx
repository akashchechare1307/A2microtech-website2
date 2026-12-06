import { useLocation } from 'react-router-dom';
import { CorporateHeader } from './CorporateHeader';
import { StoreHeader } from './StoreHeader';

/**
 * Intelligent Header router:
 * Renders the corporate executive header on corporate pages,
 * and the shopping-focused store header on A2 Microtech Electronics division pages.
 */
export function Header() {
  const { pathname } = useLocation();

  const isStoreRoute = (path: string): boolean => {
    const p = path.toLowerCase();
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
  };

  return isStoreRoute(pathname) ? <StoreHeader /> : <CorporateHeader />;
}
