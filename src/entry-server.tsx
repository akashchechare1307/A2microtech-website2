import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppRoutes } from './AppRoutes';
import { SeoProvider } from './context/SeoContext';
import { renderSeoHeadTags, SITE_URL, toAbsoluteUrl, escapeHtmlText } from './lib/seo';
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
  const products = getAllProducts();
  const productByPath = new Map(products.map((p) => [productPath(p), p]));
  const today = new Date().toISOString().split('T')[0];

  const getPriority = (route: string): { priority: string; changefreq: string } => {
    if (route === '/') return { priority: '1.0', changefreq: 'weekly' };
    if (route === '/electronics' || route === GSM_PATH) return { priority: '0.95', changefreq: 'weekly' };
    if (route === '/products') return { priority: '0.9', changefreq: 'daily' };
    if (['/about', '/businesses', '/solutions', '/contact'].includes(route)) {
      return { priority: '0.85', changefreq: 'monthly' };
    }
    if (route.startsWith('/products/')) return { priority: '0.8', changefreq: 'weekly' };
    return { priority: '0.75', changefreq: 'monthly' };
  };

  const urls = routes
    .map((route) => {
      const loc = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
      const { priority, changefreq } = getPriority(route);
      const prod = productByPath.get(route);
      const imageXml = prod?.image
        ? [
            '    <image:image>',
            `      <image:loc>${escapeHtmlText(toAbsoluteUrl(prod.image))}</image:loc>`,
            `      <image:title>${escapeHtmlText(prod.name)}</image:title>`,
            '    </image:image>',
          ].join('\n')
        : '';

      return [
        '  <url>',
        `    <loc>${loc}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${changefreq}</changefreq>`,
        `    <priority>${priority}</priority>`,
        ...(imageXml ? [imageXml] : []),
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildMerchantFeedXml(): string {
  const products = getAllProducts();
  const items = products
    .map((p) => {
      const url = `${SITE_URL}${productPath(p)}`;
      const price = Number(p.price);
      const oldPrice = p.old_price ? Number(p.old_price) : 0;
      const hasDiscount = Number.isFinite(oldPrice) && oldPrice > price;
      const shippingCost = price >= 999 ? '0 INR' : '30 INR';
      const sku = p.sku || `A2-${p.id}`;
      const desc =
        p.description?.trim() ||
        `Buy ${p.name} online in India at ₹${price} from A2 Microtech Electronics, Pune with fast dispatch and Cash on Delivery.`;

      return [
        '    <item>',
        `      <g:id>${escapeHtmlText(sku)}</g:id>`,
        `      <g:title>${escapeHtmlText(p.name)}</g:title>`,
        `      <g:description>${escapeHtmlText(desc)}</g:description>`,
        `      <g:link>${escapeHtmlText(url)}</g:link>`,
        `      <g:image_link>${escapeHtmlText(toAbsoluteUrl(p.image || '/a2microtech-logo.jpg'))}</g:image_link>`,
        `      <g:availability>${p.stock > 0 ? 'in_stock' : 'out_of_stock'}</g:availability>`,
        '      <g:condition>new</g:condition>',
        ...(hasDiscount
          ? [
              `      <g:price>${oldPrice.toFixed(2)} INR</g:price>`,
              `      <g:sale_price>${price.toFixed(2)} INR</g:sale_price>`,
            ]
          : [`      <g:price>${price.toFixed(2)} INR</g:price>`]),
        `      <g:brand>${escapeHtmlText(p.brand || 'A2 Microtech')}</g:brand>`,
        `      <g:mpn>${escapeHtmlText(sku)}</g:mpn>`,
        '      <g:google_product_category>Electronics &gt; Circuit Boards &amp; Components</g:google_product_category>',
        `      <g:product_type>${escapeHtmlText(p.category)}</g:product_type>`,
        '      <g:shipping>',
        '        <g:country>IN</g:country>',
        '        <g:service>Standard COD &amp; Prepaid</g:service>',
        `        <g:price>${shippingCost}</g:price>`,
        '      </g:shipping>',
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '  <channel>',
    '    <title>A2 Microtech Electronics — Product Feed</title>',
    `    <link>${SITE_URL}/electronics</link>`,
    '    <description>Electronic components, development boards, sensors, robotics modules, and agricultural GSM controllers from A2 Microtech Pvt Ltd, Pune.</description>',
    items,
    '  </channel>',
    '</rss>',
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
