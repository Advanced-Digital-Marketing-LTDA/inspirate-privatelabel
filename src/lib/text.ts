/** Split a textarea value into paragraphs (blank-line separated). */
export const paragraphs = (value?: string | null): string[] =>
  (value ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Allow only site-relative, anchor, https, mailto and tel links from CMS fields. */
export function safeHref(value?: string | null): string | undefined {
  const href = value?.trim();
  if (!href) return undefined;
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (href.startsWith('#')) return href;
  if (/^(https:\/\/|mailto:|tel:)/i.test(href)) return href;
  return undefined;
}

export const isExternal = (href?: string) => !!href && /^https?:\/\//i.test(href);
