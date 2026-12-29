import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const ssrOutDir = path.join(rootDir, '.ssr-temp');

function runVite(args) {
  execFileSync(process.execPath, [viteBin, ...args], {
    cwd: rootDir,
    stdio: 'inherit',
  });
}

function injectRouteHtml(template, { html, head }) {
  return template
    .replace(/<!--seo-start-->[\s\S]*?<!--seo-end-->/, head)
    .replace('<!--app-html-->', html);
}

async function main() {
  // 1. Build production browser bundle
  runVite(['build']);

  // 2. Build SSR entry bundle temporarily
  fs.rmSync(ssrOutDir, { recursive: true, force: true });
  runVite(['build', '--ssr', 'src/entry-server.tsx', '--outDir', '.ssr-temp']);

  try {
    const serverEntryPath = path.join(ssrOutDir, 'entry-server.js');
    const { render, getAllAppPrerenderRoutes, buildSitemapXml, buildMerchantFeedXml } = await import(
      pathToFileURL(serverEntryPath).href
    );

    const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

    // 3. Generate sitemap.xml and Google Merchant Center feed (for both public/ and dist/)
    const sitemap = buildSitemapXml();
    fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemap, 'utf8');

    const merchantFeed = buildMerchantFeedXml();
    fs.writeFileSync(path.join(publicDir, 'google-products.xml'), merchantFeed, 'utf8');
    fs.writeFileSync(path.join(distDir, 'google-products.xml'), merchantFeed, 'utf8');

    // 4. Prerender all indexable routes + app shell routes (login/account/admin remain noindex)
    const routes = getAllAppPrerenderRoutes();
    for (const route of routes) {
      const rendered = render(route);
      const outHtml = injectRouteHtml(template, rendered);
      const outFile =
        route === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, route.replace(/^\//, ''), 'index.html');
      fs.mkdirSync(path.dirname(outFile), { recursive: true });
      fs.writeFileSync(outFile, outHtml, 'utf8');
    }

    // 5. Prerender 404.html with noindex metadata
    const notFoundRendered = render('/404-page-not-found');
    fs.writeFileSync(path.join(distDir, '404.html'), injectRouteHtml(template, notFoundRendered), 'utf8');

    console.log(`Prerendered ${routes.length} routes + 404.html and generated sitemap.xml`);
  } finally {
    fs.rmSync(ssrOutDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
