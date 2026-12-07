import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { StoreConfigProvider } from '@/context/StoreConfigContext';
import { CartProvider } from '@/context/CartContext';
import { WishlistProvider } from '@/context/WishlistContext';
import { AnnouncementBar } from '@/components/AnnouncementBar';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { FloatingHelpWidget } from '@/components/FloatingHelpWidget';

// Corporate Pages
import { CorporateHomePage } from '@/pages/CorporateHomePage';
import { AboutPage } from '@/pages/AboutPage';
import { BusinessesPage } from '@/pages/BusinessesPage';
import { SolutionsPage } from '@/pages/SolutionsPage';
import { PortfolioPage } from '@/pages/PortfolioPage';
import { NewsPage } from '@/pages/NewsPage';
import { ContactPage } from '@/pages/ContactPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Electronics Division & Commerce Pages
import { ElectronicsStorePage } from '@/pages/ElectronicsStorePage';
import { ProductsPage } from '@/pages/ProductsPage';
import { ProductDetailPage } from '@/pages/ProductDetailPage';
import { GsmProductPage } from '@/pages/GsmProductPage';
import { WishlistPage } from '@/pages/WishlistPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { OrderConfirmationPage } from '@/pages/OrderConfirmationPage';
import { MyOrdersPage } from '@/pages/MyOrdersPage';
import { OrderDetailPage } from '@/pages/OrderDetailPage';
import { ProjectIdeaPage } from '@/pages/ProjectIdeaPage';
import { LoginPage } from '@/pages/LoginPage';
import { AccountPage } from '@/pages/AccountPage';
import { AdminPage } from '@/pages/AdminPage';
import { GSM_PATH } from '@/lib/routes';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => {
        const el = document.getElementById(hash.slice(1));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function ConditionalAnnouncementBar() {
  const { pathname } = useLocation();
  const p = pathname.toLowerCase();
  const isStore =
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
    p.startsWith('/compinfo') ||
    p.startsWith('/login') ||
    p.startsWith('/signup') ||
    p.startsWith('/register') ||
    p.startsWith('/account') ||
    p.startsWith('/admin');

  return isStore ? <AnnouncementBar /> : null;
}

export function AppRoutes() {
  return (
    <AuthProvider>
      <StoreConfigProvider>
        <CartProvider>
          <WishlistProvider>
            <ScrollToTop />
            <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
              <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[60] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold text-slate-900 shadow-md"
              >
                Skip to content
              </a>

              {/* Announcement bar appears on electronics division pages */}
              <ConditionalAnnouncementBar />

              {/* Header dynamically switches between Corporate and Store */}
              <Header />

              <main id="main" className="flex-1">
                <Routes>
                  {/* ── Official A2 Microtech Corporate Routes ── */}
                  <Route path="/" element={<CorporateHomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/businesses" element={<BusinessesPage />} />
                  <Route path="/our-businesses" element={<Navigate to="/businesses" replace />} />
                  <Route path="/solutions" element={<SolutionsPage />} />
                  <Route path="/products-and-solutions" element={<Navigate to="/solutions" replace />} />
                  <Route path="/portfolio" element={<PortfolioPage />} />
                  <Route path="/projects" element={<Navigate to="/portfolio" replace />} />
                  <Route path="/news" element={<NewsPage />} />
                  <Route path="/updates" element={<Navigate to="/news" replace />} />
                  <Route path="/contact" element={<ContactPage />} />

                  {/* ── Auth, Customer Account & Admin Portal ── */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<Navigate to="/login?tab=signup" replace />} />
                  <Route path="/register" element={<Navigate to="/login?tab=signup" replace />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/admin/login" element={<Navigate to="/login?tab=admin&redirect=/admin" replace />} />

                  {/* ── A2 Microtech Electronics Division Routes ── */}
                  <Route path="/electronics" element={<ElectronicsStorePage />} />
                  <Route path="/store" element={<Navigate to="/electronics" replace />} />
                  <Route path="/shop" element={<Navigate to="/electronics" replace />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/app/search" element={<ProductsPage />} />
                  <Route path={GSM_PATH} element={<GsmProductPage />} />
                  <Route path="/products/gsm-motor-controller" element={<Navigate to={GSM_PATH} replace />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/CompInfo/:slug" element={<ProductDetailPage />} />
                  <Route path="/wishlist" element={<WishlistPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/Order" element={<CheckoutPage />} />
                  <Route path="/order-confirmation" element={<OrderConfirmationPage />} />
                  <Route path="/order-success" element={<OrderConfirmationPage />} />
                  <Route path="/myorders" element={<MyOrdersPage />} />
                  <Route path="/order/:id" element={<OrderDetailPage />} />
                  <Route path="/request/project/idea" element={<ProjectIdeaPage />} />

                  {/* ── 404 Fallback ── */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </main>

              {/* Corporate & Store Unified Footer */}
              <Footer />

              {/* Cart Drawer for Store Interactions */}
              <CartDrawer />

              {/* Quick Floating WhatsApp & Instant Support Widget */}
              <FloatingHelpWidget />
            </div>
          </WishlistProvider>
        </CartProvider>
      </StoreConfigProvider>
    </AuthProvider>
  );
}
