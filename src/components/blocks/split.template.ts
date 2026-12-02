import type { Template } from 'tinacms';
import { actionsField } from './shared-fields';

export const splitBlockSchema: Template = {
  name: 'split',
  label: 'Texto com imagem',
  fields: [
    { type: 'string', name: 'eyebrow', label: 'Chamada pequena' },
    { type: 'string', name: 'heading', label: 'Título' },
    {
      type: 'string',
      name: 'body',
      label: 'Texto',
      ui: { component: 'textarea' },
      description: 'Separe parágrafos com uma linha em branco.',
    },
    actionsField(),
    { type: 'image', name: 'image', label: 'Imagem' },
    { type: 'string', name: 'imageAlt', label: 'Descrição da imagem (acessibilidade)' },
    {
      type: 'string',
      name: 'imageSide',
      label: 'Lado da imagem',
      options: [
        { label: 'Direita', value: 'right' },
        { label: 'Esquerda', value: 'left' },
      ],
    },
  ],
  ui: { defaultItem: { heading: 'Título da seção', imageSide: 'right' } },
};
