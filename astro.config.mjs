import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';
import tina from '@tinacms/astro/integration';
import { tinaAdminDevRedirect } from '@tinacms/astro/vite';
import tailwindcss from '@tailwindcss/vite';

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

// Pages prerender to static HTML; the quote endpoint, health check and the
// visual-editing island endpoint (/tina-island/...) run on the standalone Node
// server (`node ./dist/server/entry.mjs`), as on every Coolify site.
// A production build without SITE_URL would bake localhost into canonicals and make the
// same-origin check reject every form POST, so refuse to build instead.
if (process.env.NODE_ENV === 'production' && !process.env.SITE_URL) {
  throw new Error('SITE_URL is required for production builds (the site origin, e.g. https://privatelabel.inspirate.com.br).');
}
const site = process.env.SITE_URL || 'http://localhost:3000';
const siteUrl = new URL(site);

export default defineConfig({
  site,
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  devToolbar: { enabled: false },
  // Behind Coolify's proxy the browser's Origin must match the request origin Astro
  // derives, or its same-origin check rejects every form POST with a 403. Trust the
  // site's own host (from SITE_URL) so /api/quote accepts submissions from it only.
  security: {
    allowedDomains: [{
      protocol: siteUrl.protocol.replace(':', ''),
      hostname: siteUrl.hostname,
      ...(siteUrl.port ? { port: siteUrl.port } : {}),
    }],
  },
  compressHTML: true,
  integrations: [
    tina(),
    // The thank-you page is only reached after a quote: noindex, so keep it out of the
    // sitemap (unlistedSlugs in src/lib/site.ts).
    sitemap({ filter: (page) => !/\/obrigado\/?$/.test(new URL(page).pathname) }),
  ],
  build: { inlineStylesheets: 'always' },
  image: {
    layout: 'constrained',
    // Tina Cloud rewrites CMS image src to assets.tina.io.
    remotePatterns: [{ protocol: 'https', hostname: 'assets.tina.io' }],
  },
  vite: {
    plugins: [tailwindcss(), tinaAdminDevRedirect()],
    // tinacms is bundled into the server so the runtime image ships without the package and its zod 3.
    ssr: { noExternal: ['@tinacms/astro', '@tinacms/bridge', 'tinacms'] },
  },
});
