const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const { TICKET_TYPES } = require('../utils/ticketConfig');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('Cria o painel de tickets no canal atual')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    // Embed principal (igual ao print)
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('🌌 ROBLOX UNIVERSE')
      .setDescription(
        '**TICKET UNIVERSE BLOX**\n\n' +
        'Selecione uma categoria abaixo para abrir seu ticket.\n' +
        'Nossa equipe irá te atender o mais rápido possível!'
      )
      .setImage('https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Milky_Way_Arch.jpg/1280px-Milky_Way_Arch.jpg')
      .setFooter({ text: 'Universe Blox • Sistema de Tickets' })
      .setTimestamp();

    // Menu de seleção com os tipos de ticket
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('ticket_select')
      .setPlaceholder('📋 OPÇÕES — Selecione o tipo de ticket')
      .addOptions(
        TICKET_TYPES.map(type => ({
          label: type.label,
          description: type.description,
          value: type.value,
          emoji: type.emoji,
        }))
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.channel.send({ embeds: [embed], components: [row] });
    await interaction.reply({ content: '✅ Painel de tickets criado com sucesso!', ephemeral: true });
  },
};
