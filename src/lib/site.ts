/** Search engines are kept out until PUBLIC_ALLOW_INDEXING=true is set at build time. */
export const allowIndexing = import.meta.env.PUBLIC_ALLOW_INDEXING === 'true';

/**
 * Pages a visitor only reaches after submitting the form: noindex, and left out of
 * llms.txt and the sitemap (astro.config.mjs). Crawling stays allowed so the noindex is read.
 */
export const unlistedSlugs = new Set(['obrigado']);
