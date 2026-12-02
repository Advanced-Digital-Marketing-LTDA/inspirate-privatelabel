import type { Template } from 'tinacms';

export const stepsBlockSchema: Template = {
  name: 'steps',
  label: 'Passo a passo',
  fields: [
    { type: 'string', name: 'heading', label: 'Título' },
    { type: 'string', name: 'intro', label: 'Texto de abertura', ui: { component: 'textarea' } },
    {
      type: 'object',
      name: 'items',
      label: 'Passos (a numeração é automática)',
      list: true,
      ui: {
        defaultItem: { title: 'Novo passo', text: '' },
        itemProps: (item: { title?: string }) => ({ label: item.title ?? '' }),
      },
      fields: [
        { type: 'string', name: 'title', label: 'Título' },
        { type: 'string', name: 'text', label: 'Texto', ui: { component: 'textarea' } },
      ],
    },
  ],
  ui: { defaultItem: { heading: 'Como funciona' } },
};
