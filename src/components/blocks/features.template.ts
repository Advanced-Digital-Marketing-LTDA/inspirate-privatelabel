import type { Template } from 'tinacms';

export const featuresBlockSchema: Template = {
  name: 'features',
  label: 'Lista de diferenciais',
  fields: [
    { type: 'string', name: 'heading', label: 'Título' },
    { type: 'string', name: 'intro', label: 'Texto de abertura', ui: { component: 'textarea' } },
    {
      type: 'object',
      name: 'items',
      label: 'Itens',
      list: true,
      ui: {
        defaultItem: { title: 'Novo item', text: '' },
        itemProps: (item: { title?: string }) => ({ label: item.title ?? '' }),
      },
      fields: [
        { type: 'string', name: 'title', label: 'Título' },
        { type: 'string', name: 'text', label: 'Texto', ui: { component: 'textarea' } },
      ],
    },
  ],
  ui: { defaultItem: { heading: 'Título da seção' } },
};
