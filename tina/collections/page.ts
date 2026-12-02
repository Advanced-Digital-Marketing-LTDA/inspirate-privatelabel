import type { Collection } from 'tinacms';
import { heroBlockSchema } from '../../src/components/blocks/hero.template';
import { featuresBlockSchema } from '../../src/components/blocks/features.template';
import { stepsBlockSchema } from '../../src/components/blocks/steps.template';
import { splitBlockSchema } from '../../src/components/blocks/split.template';
import { faqBlockSchema } from '../../src/components/blocks/faq.template';
import { ctaBlockSchema } from '../../src/components/blocks/cta.template';
import { quoteFormBlockSchema } from '../../src/components/blocks/quoteForm.template';

export const PageCollection: Collection = {
  name: 'page',
  label: 'Páginas',
  path: 'src/content/page',
  format: 'json',
  ui: {
    router: ({ document }) => (document._sys.filename === 'home' ? '/' : `/${document._sys.filename}/`),
  },
  fields: [
    {
      name: 'seoTitle',
      label: 'Título (SEO)',
      type: 'string',
      isTitle: true,
      required: true,
      description: 'Aparece na aba do navegador e nos resultados de busca, não na página.',
    },
    {
      name: 'description',
      label: 'Descrição (SEO)',
      type: 'string',
      ui: { component: 'textarea' },
      description: 'Aparece nos resultados de busca. Se vazia, vale a descrição padrão do site.',
    },
    { name: 'socialImage', label: 'Imagem de compartilhamento', type: 'image' },
    {
      type: 'object',
      list: true,
      name: 'blocks',
      label: 'Seções da página',
      description: 'Adicione, reordene e edite as seções. O que o visitante lê no topo é o título da seção Destaque.',
      ui: { visualSelector: true },
      templates: [
        heroBlockSchema,
        featuresBlockSchema,
        stepsBlockSchema,
        splitBlockSchema,
        faqBlockSchema,
        ctaBlockSchema,
        quoteFormBlockSchema,
      ],
    },
  ],
};
