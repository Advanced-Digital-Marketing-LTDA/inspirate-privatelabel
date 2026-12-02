import type { Template } from 'tinacms';

export const faqBlockSchema: Template = {
  name: 'faq',
  label: 'Perguntas frequentes',
  fields: [
    { type: 'string', name: 'heading', label: 'Título' },
    {
      type: 'object',
      name: 'items',
      label: 'Perguntas',
      list: true,
      ui: {
        defaultItem: { question: 'Nova pergunta', answer: '' },
        itemProps: (item: { question?: string }) => ({ label: item.question ?? '' }),
      },
      fields: [
        { type: 'string', name: 'question', label: 'Pergunta' },
        { type: 'string', name: 'answer', label: 'Resposta', ui: { component: 'textarea' } },
      ],
    },
  ],
  ui: { defaultItem: { heading: 'Perguntas frequentes' } },
};
