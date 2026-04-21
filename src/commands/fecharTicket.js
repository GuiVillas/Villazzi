const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { closeTicket } = require('../utils/ticketUtils');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('fechar-ticket')
    .setDescription('Fecha o ticket atual')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  async execute(interaction, client) {
    const ticket = client.tickets.get(interaction.channel.id);
    if (!ticket) {
      return interaction.reply({
        content: '❌ Este canal não é um ticket!',
        ephemeral: true,
      });
    }

    await interaction.reply({ content: '🔒 Fechando ticket...' });
    await closeTicket(interaction.channel, interaction.user, client);
  },
};
