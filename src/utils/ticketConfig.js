// Configurações dos tipos de ticket
const TICKET_TYPES = [
  {
    value: 'suporte',
    label: 'Suporte',
    description: 'Precisa de ajuda? Abra um ticket aqui!',
    emoji: '🔴',
    color: 0xED4245,    // Vermelho
    title: '🔴 Suporte',
  },
  {
    value: 'denuncia',
    label: 'Denúncias',
    description: 'Reporte um usuário ou situação',
    emoji: '⚠️',
    color: 0xFEE75C,    // Amarelo
    title: '⚠️ Denuncia',
  },
];

module.exports = { TICKET_TYPES };
