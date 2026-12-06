import { useContext, useEffect } from 'react';
import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE,
  normalizeJsonLd,
  serializeJsonLd,
  toAbsoluteUrl,
  type PageMetaOptions,
} from '@/lib/seo';
import { SeoHeadContext } from '@/lib/seoContext';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  el.href = href;
}

/**
 * Sets document title, description, canonical link, robots, social meta, and route JSON-LD.
 * Synchronously captures metadata during SSR and updates document.head on client navigation.
 */
export function usePageMeta(
  titleOrOptions: string | PageMetaOptions,
  description?: string,
) {
  const options: PageMetaOptions =
    typeof titleOrOptions === 'string'
      ? { title: titleOrOptions, description }
      : titleOrOptions;

  const collector = useContext(SeoHeadContext);
  if (collector) {
    collector.meta = options;
  }

  const serializedSchema = (() => {
    const schemas = normalizeJsonLd(options.jsonLd);
    return schemas.length > 0 ? serializeJsonLd(schemas) : '';
  })();

  useEffect(() => {
    const fallbackPath =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    const canonical = buildCanonicalUrl(options.canonicalPath ?? fallbackPath);
    const desc =
      options.description ||
      'A2 Microtech — Hardware engineering, smart GSM agricultural motor controllers, and 200+ tested electronic components in Pune, India.';
    const ogImage = toAbsoluteUrl(options.ogImage || DEFAULT_OG_IMAGE);
    const ogType = options.ogType || 'website';
    const robots = options.noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = options.title;
    upsertMeta('name', 'title', options.title);
    upsertMeta('name', 'description', desc);
    if (options.keywords) {
      upsertMeta('name', 'keywords', options.keywords);
    }
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'googlebot', robots);
    upsertLink('canonical', canonical);

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:site_name', 'A2 Microtech');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:title', options.title);
    upsertMeta('property', 'og:description', desc);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', options.title);
    upsertMeta('name', 'twitter:description', desc);
    upsertMeta('name', 'twitter:image', ogImage);

    const existingJsonLd = document.getElementById('route-jsonld');
    if (serializedSchema) {
      if (existingJsonLd) {
        existingJsonLd.textContent = serializedSchema;
      } else {
        const script = document.createElement('script');
        script.id = 'route-jsonld';
        script.type = 'application/ld+json';
        script.textContent = serializedSchema;
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [
    options.title,
    options.description,
    options.canonicalPath,
    options.keywords,
    options.ogType,
    options.ogImage,
    options.noindex,
    serializedSchema,
  ]);
}
