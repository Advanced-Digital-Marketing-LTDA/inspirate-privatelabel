import type { Collection } from 'tinacms';

export const ConfigCollection: Collection = {
  name: 'config',
  label: 'Configurações do site',
  path: 'src/content/config',
  format: 'json',
  ui: {
    global: true,
    allowedActions: { create: false, delete: false },
  },
  fields: [
    {
      name: 'siteName',
      label: 'Nome do site',
      type: 'string',
      required: true,
      description: 'Aparece no cabeçalho e no título do navegador.',
    },
    {
      name: 'description',
      label: 'Descrição padrão (SEO)',
      type: 'string',
      required: true,
      ui: { component: 'textarea' },
      description: 'Usada nos resultados de busca quando a página não tem descrição própria.',
    },
    { name: 'socialImage', label: 'Imagem de compartilhamento', type: 'image' },
    {
      name: 'whatsapp',
      label: 'WhatsApp (só números, com DDI e DDD)',
      type: 'string',
      description: 'Exemplo: 5547999999999. Se vazio, os botões de WhatsApp não aparecem.',
    },
    { name: 'email', label: 'E-mail de contato', type: 'string', description: 'Se vazio, não aparece no rodapé.' },
    { name: 'instagram', label: 'Instagram (URL)', type: 'string' },
    { name: 'retailUrl', label: 'Link da loja (varejo)', type: 'string', required: true },
    { name: 'wholesaleUrl', label: 'Link do atacado', type: 'string', required: true },
    {
      name: 'nav',
      label: 'Menu',
      type: 'object',
      list: true,
      ui: { itemProps: (item: { label?: string }) => ({ label: item.label }) },
      fields: [
        { name: 'label', label: 'Texto', type: 'string', required: true },
        { name: 'link', label: 'Link', type: 'string', required: true },
      ],
    },
    {
      name: 'legal',
      label: 'Dados da empresa (rodapé)',
      type: 'string',
      ui: { component: 'textarea' },
      description: 'Razão social, CNPJ e endereço. Se vazio, não aparece.',
    },
  ],
};
