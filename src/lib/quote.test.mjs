import assert from 'node:assert/strict';
import test from 'node:test';
import { createRateLimiter, forwardQuote, parseQuote, QuoteDeliveryError } from './quote.mjs';

const form = (fields) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
const valid = { name: 'Ana', brand: 'Marca X', email: 'ana@marcax.com.br', product: 'Pijamas', volume: '300 peças por modelo' };

test('accepts a complete briefing', () => {
  const result = parseQuote(form({ ...valid, phone: '+55 47 99999-9999', message: 'Olá' }));
  assert.equal(result.ok, true);
  assert.equal(result.lead.brand, 'Marca X');
});

test('rejects missing required fields and bad email', () => {
  assert.deepEqual(parseQuote(form({ ...valid, brand: '' })), { ok: false, code: 'invalid' });
  assert.deepEqual(parseQuote(form({ ...valid, email: 'ana@' })), { ok: false, code: 'invalid' });
  assert.deepEqual(parseQuote(form({ ...valid, phone: 'abc' })), { ok: false, code: 'invalid' });
});

test('rejects oversize fields', () => {
  assert.deepEqual(parseQuote(form({ ...valid, message: 'x'.repeat(4001) })), { ok: false, code: 'invalid' });
});

test('flags the honeypot as spam', () => {
  assert.deepEqual(parseQuote(form({ ...valid, website: 'http://spam.example' })), { ok: false, code: 'spam' });
});

test('forwarding without a configured webhook fails loudly', async () => {
  await assert.rejects(() => forwardQuote({ name: 'a' }, {}), QuoteDeliveryError);
});

test('forwards JSON with the bearer token', async () => {
  let seen;
  await forwardQuote({ name: 'Ana' }, { QUOTE_WEBHOOK_URL: 'https://crm.example/hook', QUOTE_WEBHOOK_TOKEN: 't' }, async (url, init) => {
    seen = { url, init };
    return { ok: true, status: 200 };
  });
  assert.equal(seen.url, 'https://crm.example/hook');
  assert.equal(seen.init.headers.Authorization, 'Bearer t');
  assert.equal(JSON.parse(seen.init.body).source, 'privatelabel.inspirate.com.br');
});

test('a failing webhook surfaces as a delivery error', async () => {
  await assert.rejects(
    () => forwardQuote({ name: 'a' }, { QUOTE_WEBHOOK_URL: 'https://crm.example/hook' }, async () => ({ ok: false, status: 500 })),
    QuoteDeliveryError,
  );
});

test('rate limiter blocks after the maximum', () => {
  const limited = createRateLimiter(2, 1000);
  assert.equal(limited('1.1.1.1', 0), false);
  assert.equal(limited('1.1.1.1', 1), false);
  assert.equal(limited('1.1.1.1', 2), true);
  assert.equal(limited('1.1.1.1', 2000), false);
});
