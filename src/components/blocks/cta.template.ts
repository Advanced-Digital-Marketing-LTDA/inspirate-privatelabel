import type { Template } from 'tinacms';
import { actionsField } from './shared-fields';

export const ctaBlockSchema: Template = {
  name: 'cta',
  label: 'Chamada para ação',
  fields: [
    { type: 'string', name: 'heading', label: 'Título' },
    { type: 'string', name: 'text', label: 'Texto', ui: { component: 'textarea' } },
    actionsField(),
  ],
  ui: { defaultItem: { heading: 'Vamos conversar?' } },
};
