// Quote request validation and forwarding for the private-label form.

export const LIMITS = { name: 120, brand: 160, email: 254, phone: 40, product: 80, volume: 160, links: 500, message: 4000 };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Collapse whitespace and trim; keep newlines in free text. */
const clean = (value, multiline = false) => {
  const text = typeof value === 'string' ? value : '';
  return (multiline ? text.replace(/[ \t]+/g, ' ') : text.replace(/\s+/g, ' ')).trim();
};

/**
 * Validate a submitted form.
 * @param {FormData} form
 * @returns {{ ok: true, lead: Record<string, string> } | { ok: false, code: 'spam' | 'invalid' }}
 */
export function parseQuote(form) {
  // Honeypot: real visitors never see or fill this field.
  if (clean(form.get('website'))) return { ok: false, code: 'spam' };

  const lead = {
    name: clean(form.get('name')),
    brand: clean(form.get('brand')),
    email: clean(form.get('email')),
    phone: clean(form.get('phone')),
    product: clean(form.get('product')),
    volume: clean(form.get('volume')),
    links: clean(form.get('links')),
    message: clean(form.get('message'), true),
  };

  for (const [key, max] of Object.entries(LIMITS)) {
    if (lead[key].length > max) return { ok: false, code: 'invalid' };
  }
  if (!lead.name || !lead.brand || !lead.product || !lead.volume) return { ok: false, code: 'invalid' };
  if (!EMAIL.test(lead.email)) return { ok: false, code: 'invalid' };
  // WhatsApp/phone is optional, but when present it must look like a phone number.
  if (lead.phone && !/^[+\d][\d\s().-]{6,}$/.test(lead.phone)) return { ok: false, code: 'invalid' };
  return { ok: true, lead };
}

/**
 * Send the lead to the CRM webhook. Throws when delivery is not configured or fails,
 * so the caller can tell the visitor instead of pretending the lead was received.
 */
export async function forwardQuote(lead, env, fetchImpl = fetch) {
  const url = env.QUOTE_WEBHOOK_URL;
  if (!url) throw new QuoteDeliveryError('not-configured');
  const headers = { 'Content-Type': 'application/json' };
  if (env.QUOTE_WEBHOOK_TOKEN) headers.Authorization = `Bearer ${env.QUOTE_WEBHOOK_TOKEN}`;
  const response = await fetchImpl(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ source: 'privatelabel.inspirate.com.br', submittedAt: new Date().toISOString(), ...lead }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new QuoteDeliveryError(`webhook-${response.status}`);
}

export class QuoteDeliveryError extends Error {
  constructor(reason) {
    super(`Quote delivery failed: ${reason}`);
    this.reason = reason;
  }
}

/** Best-effort per-IP limiter for a single instance. */
export function createRateLimiter(max, windowMs, cap = 5000) {
  const windows = new Map();
  return function isRateLimited(ip, now = Date.now()) {
    for (const [key, value] of windows) if (value.reset <= now) windows.delete(key);
    const entry = windows.get(ip);
    if (!entry) {
      windows.set(ip, { count: 1, reset: now + windowMs });
      if (windows.size > cap) windows.delete(windows.keys().next().value);
      return false;
    }
    entry.count += 1;
    return entry.count > max;
  };
}
