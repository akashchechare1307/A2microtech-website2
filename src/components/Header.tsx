import { useLocation } from 'react-router-dom';
import { isStoreDivisionRoute } from '@/lib/routes';
import { CorporateHeader } from './CorporateHeader';
import { StoreHeader } from './StoreHeader';

/**
 * Intelligent Header router:
 * Renders the corporate executive header on corporate and portal pages,
 * and the shopping-focused store header on A2 Microtech Electronics division pages.
 */
export function Header() {
  const { pathname } = useLocation();
  return isStoreDivisionRoute(pathname) ? <StoreHeader /> : <CorporateHeader />;
}
