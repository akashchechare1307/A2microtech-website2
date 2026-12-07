import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppRoutes } from './AppRoutes';
import { SeoProvider } from './context/SeoContext';
import { renderSeoHeadTags, SITE_URL } from './lib/seo';
import type { SeoCollector } from './lib/seoContext';
import { getAllProducts } from './lib/products';
import { GSM_PATH, productPath } from './lib/routes';

export function getPrerenderRoutes(): string[] {
  const staticRoutes = [
    '/',
    '/about',
    '/businesses',
    '/solutions',
    '/portfolio',
    '/news',
    '/contact',
    '/electronics',
    '/products',
    GSM_PATH,
    '/request/project/idea',
  ];

  const productRoutes = getAllProducts()
    .map((p) => productPath(p))
    .filter((path) => path !== GSM_PATH);

  return Array.from(new Set([...staticRoutes, ...productRoutes]));
}

export function getAllAppPrerenderRoutes(): string[] {
  const appShellRoutes = [
    '/login',
    '/account',
    '/admin',
    '/wishlist',
    '/checkout',
    '/order-confirmation',
    '/order-success',
    '/myorders',
  ];
  return Array.from(new Set([...getPrerenderRoutes(), ...appShellRoutes]));
}

export function buildSitemapXml(): string {
  const routes = getPrerenderRoutes();
  const today = new Date().toISOString().split('T')[0];

  const getPriority = (route: string): { priority: string; changefreq: string } => {
    if (route === '/') return { priority: '1.0', changefreq: 'weekly' };
    if (route === '/electronics' || route === GSM_PATH) return { priority: '0.95', changefreq: 'weekly' };
    if (route === '/products') return { priority: '0.9', changefreq: 'daily' };
    if (['/about', '/businesses', '/solutions', '/contact'].includes(route)) {
      return { priority: '0.85', changefreq: 'monthly' };
    }
    if (route.startsWith('/products/')) return { priority: '0.7', changefreq: 'weekly' };
    return { priority: '0.75', changefreq: 'monthly' };
  };

  const urls = routes
    .map((route) => {
      const loc = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      const { priority, changefreq } = getPriority(route);
      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function render(url: string): { html: string; head: string } {
  const collector: SeoCollector = { meta: null };
  const html = renderToString(
    <SeoProvider collector={collector}>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </SeoProvider>,
  );

  const head = renderSeoHeadTags(
    collector.meta ?? {
      title: 'A2 Microtech — Hardware Engineering & Electronics Store | Pune',
      canonicalPath: url,
    },
    url,
  );

  return { html, head };
}
