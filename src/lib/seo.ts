import type { Product } from '@/types';

export const SITE_URL = 'https://a2microtech.in';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/a2microtech-logo.jpg`;

export type JsonLdNode = Record<string, unknown>;

export interface PageMetaOptions {
  title: string;
  description?: string;
  canonicalPath?: string;
  keywords?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  noindex?: boolean;
  jsonLd?: JsonLdNode | JsonLdNode[];
}

export function normalizePath(path?: string): string {
  if (!path || path === '/') return '/';
  const cleaned = path.split('?')[0].split('#')[0];
  if (cleaned === '/') return '/';
  return cleaned.startsWith('/') ? cleaned.replace(/\/+$/, '') : `/${cleaned.replace(/\/+$/, '')}`;
}

export function toAbsoluteUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized}`;
}

export function buildCanonicalUrl(path?: string): string {
  const normalized = normalizePath(path);
  return normalized === '/' ? `${SITE_URL}/` : `${SITE_URL}${normalized}`;
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function serializeJsonLd(nodes: JsonLdNode[]): string {
  const payload = nodes.length === 1 ? nodes[0] : { '@context': 'https://schema.org', '@graph': nodes };
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

export function normalizeJsonLd(jsonLd?: JsonLdNode | JsonLdNode[]): JsonLdNode[] {
  if (!jsonLd) return [];
  return Array.isArray(jsonLd) ? jsonLd : [jsonLd];
}

export function renderSeoHeadTags(meta: PageMetaOptions, fallbackPath = '/'): string {
  const canonical = buildCanonicalUrl(meta.canonicalPath ?? fallbackPath);
  const title = meta.title;
  const description =
    meta.description ||
    'A2 Microtech (A2 Microtech Pvt Ltd) — Hardware engineering, smart GSM agricultural motor controllers, and 200+ tested electronic components in Pune with pan-India Cash on Delivery.';
  const ogImage = toAbsoluteUrl(meta.ogImage || DEFAULT_OG_IMAGE);
  const ogType = meta.ogType || 'website';
  const robots = meta.noindex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  const lines = [
    `<title>${escapeHtmlText(title)}</title>`,
    `<meta name="title" content="${escapeHtmlAttr(title)}" />`,
    `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
    ...(meta.keywords ? [`<meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />`] : []),
    `<meta name="robots" content="${robots}" />`,
    `<meta name="googlebot" content="${robots}" />`,
    `<link rel="canonical" href="${escapeHtmlAttr(canonical)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:site_name" content="A2 Microtech" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(canonical)}" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`,
  ];

  const schemas = normalizeJsonLd(meta.jsonLd);
  if (schemas.length > 0) {
    lines.push(`<script id="route-jsonld" type="application/ld+json">${serializeJsonLd(schemas)}</script>`);
  }

  return lines.join('\n    ');
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}

export function buildFaqSchema(faqs: Array<{ q: string; a: string }>): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };
}

export function buildProductSchema(
  product: Product,
  urlPath: string,
  extra?: {
    description?: string;
    reviews?: Array<{ author: string; ratingValue: number; reviewBody: string }>;
  },
): JsonLdNode {
  const canonical = buildCanonicalUrl(urlPath);
  const price = Number(product.price);
  const schema: JsonLdNode = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description:
      extra?.description ||
      product.description ||
      `${product.name} supplied by A2 Microtech Electronics, Pune with pan-India Cash on Delivery.`,
    image: toAbsoluteUrl(product.image || DEFAULT_OG_IMAGE),
    sku: product.sku || `A2-${product.id}`,
    category: product.category,
    brand: {
      '@type': 'Brand',
      name: product.brand || 'A2 Microtech',
    },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: Number.isFinite(price) ? price : 0,
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'A2 Microtech Pvt Ltd',
        url: `${SITE_URL}/`,
      },
    },
  };

  if (extra?.reviews && extra.reviews.length > 0) {
    const avg =
      extra.reviews.reduce((sum, r) => sum + r.ratingValue, 0) / extra.reviews.length;
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(avg.toFixed(1)),
      reviewCount: extra.reviews.length,
    };
    schema.review = extra.reviews.map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.ratingValue,
        bestRating: 5,
      },
      reviewBody: r.reviewBody,
    }));
  }

  return schema;
}
