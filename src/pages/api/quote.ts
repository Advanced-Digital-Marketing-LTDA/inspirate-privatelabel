import type { APIRoute } from 'astro';
import { createRateLimiter, forwardQuote, parseQuote } from '../../lib/quote.mjs';

// Runtime endpoint (standalone Node server). Credentials are read at request time, never baked into the build.
export const prerender = false;

const MAX_BODY_BYTES = 32 * 1024;
const isRateLimited = createRateLimiter(5, 10 * 60 * 1000);

const redirect = (location: string) => new Response(null, { status: 303, headers: { Location: location } });
const failure = (code: string) => redirect(`/?erro=${code}#orcamento`);

// The last X-Forwarded-For value is the one Coolify's proxy appended; the first is client-controlled.
function clientIp(request: Request, clientAddress: string | undefined) {
  const candidates = [request.headers.get('x-real-ip'), request.headers.get('x-forwarded-for')?.split(',').at(-1), clientAddress];
  return candidates.map((v) => v?.trim()).find((v) => v && v !== 'unknown') ?? 'unknown';
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (isRateLimited(clientIp(request, clientAddress))) return failure('limite');

  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > MAX_BODY_BYTES) return failure('invalido');

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return failure('invalido');
  }

  const parsed = parseQuote(form);
  // Bots get the normal thank-you page and nothing is forwarded.
  if (!parsed.ok) return parsed.code === 'spam' ? redirect('/obrigado/') : failure('invalido');

  try {
    await forwardQuote(parsed.lead, process.env);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    return failure('indisponivel');
  }
  return redirect('/obrigado/');
};
