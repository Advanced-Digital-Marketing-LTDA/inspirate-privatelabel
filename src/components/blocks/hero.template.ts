import type { Template } from 'tinacms';
import { actionsField } from './shared-fields';

export const heroBlockSchema: Template = {
  name: 'hero',
  label: 'Destaque (topo)',
  fields: [
    { type: 'string', name: 'eyebrow', label: 'Chamada pequena' },
    { type: 'string', name: 'headline', label: 'Título', ui: { component: 'textarea' } },
    { type: 'string', name: 'tagline', label: 'Texto de apoio', ui: { component: 'textarea' } },
    actionsField(),
    { type: 'image', name: 'image', label: 'Imagem' },
    { type: 'string', name: 'imageAlt', label: 'Descrição da imagem (acessibilidade)' },
  ],
  ui: { defaultItem: { headline: 'Título da página' } },
};
