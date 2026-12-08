import { allowIndexing } from '../lib/site';

export function GET({ site }: { site?: URL }) {
  const body = allowIndexing
    ? `User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\nDisallow: /tina-island/\nDisallow: /obrigado\n\nSitemap: ${new URL('/sitemap-index.xml', site).href}\n`
    : 'User-agent: *\nDisallow: /\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
