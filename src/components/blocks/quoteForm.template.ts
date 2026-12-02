import type { Template } from 'tinacms';

export const quoteFormBlockSchema: Template = {
  name: 'quoteForm',
  label: 'Formulário de orçamento',
  fields: [
    { type: 'string', name: 'heading', label: 'Título' },
    { type: 'string', name: 'intro', label: 'Texto de abertura', ui: { component: 'textarea' } },
    { type: 'string', name: 'submitLabel', label: 'Texto do botão' },
    {
      type: 'object',
      name: 'productOptions',
      label: 'Opções de tipo de produto',
      list: true,
      ui: { itemProps: (item: { label?: string }) => ({ label: item.label ?? '' }) },
      fields: [{ type: 'string', name: 'label', label: 'Opção' }],
    },
  ],
  ui: { defaultItem: { heading: 'Peça seu orçamento', submitLabel: 'Enviar pedido de orçamento' } },
};
