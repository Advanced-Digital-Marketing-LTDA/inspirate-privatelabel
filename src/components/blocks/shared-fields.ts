import type { Template } from 'tinacms';

type TemplateField = NonNullable<Template['fields']>[number];

export const actionsField = (name = 'actions', label = 'Botões'): TemplateField => ({
  type: 'object',
  name,
  label,
  list: true,
  ui: {
    defaultItem: { label: 'Pedir orçamento', link: '#orcamento', style: 'primary' },
    itemProps: (item: { label?: string }) => ({ label: item.label ?? '' }),
  },
  fields: [
    { type: 'string', name: 'label', label: 'Texto' },
    { type: 'string', name: 'link', label: 'Link', description: 'Use #orcamento para ir ao formulário.' },
    {
      type: 'string',
      name: 'style',
      label: 'Estilo',
      options: [
        { label: 'Principal', value: 'primary' },
        { label: 'Secundário', value: 'secondary' },
      ],
    },
  ],
});

export type Action = { label?: string | null; link?: string | null; style?: string | null };
