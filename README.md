# inspirate-privatelabel

Marca própria (private label) lead-generation site for `privatelabel.inspirate.com.br`. Astro 7 + TinaCMS (Tina Cloud), served by the standalone Node server on Coolify. Pages are static HTML; the quote endpoint (`/api/quote`), `/healthz` and the visual-editing endpoint (`/tina-island/...`) run on the Node server. No Shopify dependency.

Built from [Site-Bootstrap-ADM](https://github.com/Advanced-Digital-Marketing-LTDA/Site-Bootstrap-ADM) with the block-page pattern from the Lippincott site.

## Run it

Node 24.19 and npm 11.9 (`.node-version`).

```sh
npm ci
cp .env.example .env
npm run dev          # site on :3000, visual editor at /admin/ (local content, no Tina Cloud login)
npm test             # quote form validation, forwarding, rate limiter
npm run check        # astro check
SITE_URL=http://127.0.0.1:3000 npm run build:local && npm start
```

`npm run build` and `build:preview` compile against Tina Cloud and stop with `ERR_MISSING_CLOUD_CREDS` unless `PUBLIC_TINA_CLIENT_ID` and `TINA_TOKEN` are set (`build:preview` only skips the cloud schema check, for branches Tina Cloud has not indexed yet). `build:local` needs no credentials but builds against local content only, so use it for local checks, not for the production deploy. Always build with the scripts, never bare `astro build` (Tina generates its client first). A production build fails without `SITE_URL`.

`tina/tina-lock.json` is committed because Tina Cloud indexes the schema from it. Only `npm run dev` regenerates it, so after any change in `tina/` run `npm run dev` once and commit the updated file.

## Editing content

Content lives in `src/content/` as JSON: `page/*.json` (a list of blocks) and `config/config.json` (site name, menu, WhatsApp, links). Blocks: hero, features, steps, split, faq, cta, quoteForm. Each is a template in `src/components/blocks/*.template.ts` plus an Astro component. A new block type needs both, an entry in `tina/collections/page.ts` and one in `Blocks.astro`.

Brand colors and fonts are all in `src/styles/tokens.css`. They are a neutral placeholder palette until matched to the retail theme.

Header and footer come from the config document. They are edited in the Tina form, without the live click-to-edit overlay that page blocks have.

## Quote form

`POST /api/quote` validates the briefing, rate-limits per IP (5 per 10 minutes), ignores the honeypot field, and forwards the lead as JSON to `QUOTE_WEBHOOK_URL` (optional `QUOTE_WEBHOOK_TOKEN` as a bearer token). If the webhook is missing or fails, the visitor sees an error instead of a false thank-you, and the error is logged. Same-origin checking relies on `SITE_URL` set at build time.

## Deploy on Coolify

1. New application from this repo, branch `main`, build pack **Dockerfile** (`/Dockerfile`), Ports Exposes `3000`, domain `https://privatelabel.inspirate.com.br:3000`.
2. Build variables (the build fails with `ERR_MISSING_CLOUD_CREDS` without the two Tina values): `SITE_URL=https://privatelabel.inspirate.com.br`, `PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN`, enable source commit in build (`SOURCE_COMMIT`), `COOLIFY_BRANCH` (Coolify sets it). Keep `PUBLIC_ALLOW_INDEXING` unset until launch.
3. Runtime variables (Build Variable off): `QUOTE_WEBHOOK_URL`, `QUOTE_WEBHOOK_TOKEN`, `HOST=0.0.0.0`, `PORT=3000`.
4. Create the Tina Cloud project for this repo at app.tina.io and add the site URL as an allowed edit origin.
5. Check `/`, `/healthz`, `/build.json` and one test quote after deploying.

Search engines are kept out (`noindex`, `Disallow: /`) until `PUBLIC_ALLOW_INDEXING=true` is set and the site is rebuilt.

## Still to fill in (content, not code)

- WhatsApp number, e-mail, Instagram and company data in the config document. Empty fields are hidden.
- Retail brand tokens, logo and photography.
- Real portfolio, client logos and testimonials once approved; the page has no such section yet.
- CRM webhook URL and token.

Licensed under the [PolyForm Shield License 1.0.0](LICENSE) (see [COMMERCIAL.md](COMMERCIAL.md)).
