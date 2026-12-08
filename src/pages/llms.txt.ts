import { getConfig, listPages } from '../lib/data';

// Pages a visitor only reaches after submitting the form: kept out of llms.txt,
// the sitemap (astro.config.mjs) and robots.txt.
const unlisted = new Set(['obrigado']);

const line = (text?: string | null) => text?.replace(/\s+/g, ' ').trim() ?? '';

export async function GET({ site }: { site?: URL }) {
  const config = (await getConfig()).data.config;
  const pages = (await listPages()).filter((p) => !unlisted.has(p._sys.filename));
  const url = (path: string) => new URL(path, site).href;

  const home = pages.find((p) => p._sys.filename === 'home');
  const others = pages.filter((p) => p._sys.filename !== 'home');
  const sections = (config.nav ?? []).filter((n) => n?.label && n.link?.startsWith('/#') && n.link !== '/#orcamento');
  const whatsapp = config.whatsapp?.replace(/\D/g, '');

  const out = [
    `# ${config.siteName}`,
    '',
    `> ${line(config.description)}`,
    '',
    'A Inspirate é fábrica e marca de moda noite. Produz pijamas, camisolas, robes, kaftans e loungewear com a marca de outras empresas (private label). O pedido de orçamento é feito pelo formulário do site; não há loja nem checkout aqui.',
    '',
    '## Páginas',
    '',
    ...(home ? [`- [${line(home.seoTitle)}](${url('/')}): ${line(home.description)}`] : []),
    ...others.map((p) => `- [${line(p.seoTitle)}](${url(`/${p._sys.filename}`)}): ${line(p.description)}`),
    ...sections.map((n) => `- [${line(n!.label)}](${url(n!.link!)})`),
    '',
    '## Contato',
    '',
    `- [Pedir orçamento](${url('/#orcamento')})`,
    ...(whatsapp ? [`- [WhatsApp](https://wa.me/${whatsapp})`] : []),
    ...(config.email ? [`- E-mail: ${config.email}`] : []),
    ...(config.instagram ? [`- [Instagram](${config.instagram})`] : []),
    '',
    '## Outros sites Inspirate',
    '',
    `- [Loja Inspirate (varejo)](${config.retailUrl}): pijamas, camisolas, short doll, kaftans e robes para o consumidor final`,
    `- [Inspirate Atacado](${config.wholesaleUrl}): catálogo e pedidos para lojistas`,
    '',
  ];
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
