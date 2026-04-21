const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const { createTicketChannel, closeTicket } = require('../utils/ticketUtils');
const { TICKET_TYPES } = require('../utils/ticketConfig');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {

    // ─── Slash Commands ───────────────────────────────────────────────────
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      try {
        await command.execute(interaction, client);
      } catch (err) {
        console.error(`Erro no comando ${interaction.commandName}:`, err);
        const msg = { content: '❌ Ocorreu um erro ao executar este comando.', ephemeral: true };
        interaction.replied || interaction.deferred
          ? await interaction.followUp(msg)
          : await interaction.reply(msg);
      }
      return;
    }

    // ─── Menu de Seleção de Ticket ────────────────────────────────────────
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {
      await interaction.deferReply({ ephemeral: true });

      const ticketType = interaction.values[0];
      const user = interaction.user;
      const guild = interaction.guild;

      // Verifica se o usuário já tem um ticket aberto
      const existingTicket = [...client.tickets.entries()].find(
        ([, t]) => t.userId === user.id
      );
      if (existingTicket) {
        return interaction.editReply({
          content: `❌ Você já tem um ticket aberto: <#${existingTicket[0]}>\nFeche-o antes de abrir outro.`,
        });
      }

      try {
        const channel = await createTicketChannel(guild, user, ticketType, client);
        const config = TICKET_TYPES.find(t => t.value === ticketType);

        await interaction.editReply({
          content: `✅ Seu ticket foi aberto! Clique aqui → ${channel}\n**Tipo:** ${config.emoji} ${config.label}`,
        });
      } catch (err) {
        console.error('Erro ao criar ticket:', err);
        await interaction.editReply({
          content: '❌ Não foi possível criar o ticket. Verifique as permissões do bot e o ID da categoria.',
        });
      }
      return;
    }

    // ─── Botão: Atender Ticket ────────────────────────────────────────────
    if (interaction.isButton() && interaction.customId === 'ticket_claim') {
      const adminRoleId = process.env.ADMIN_ROLE_ID;

      // Verifica se é admin/suporte
      const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) ||
        (adminRoleId && interaction.member.roles.cache.has(adminRoleId));

      if (!isAdmin) {
        return interaction.reply({
          content: '❌ Apenas a equipe de suporte pode atender tickets!',
          ephemeral: true,
        });
      }

      const ticket = client.tickets.get(interaction.channel.id);
      if (!ticket) return;

      if (ticket.claimed) {
        return interaction.reply({
          content: `❌ Este ticket já está sendo atendido por <@${ticket.claimedBy}>`,
          ephemeral: true,
        });
      }

      // Marca como atendido
      ticket.claimed = true;
      ticket.claimedBy = interaction.user.id;
      client.tickets.set(interaction.channel.id, ticket);

      const claimEmbed = new EmbedBuilder()
        .setColor(0x57F287)
        .setDescription(`✅ **${interaction.user}** está atendendo este ticket!`)
        .setTimestamp();

      // Atualiza botões (remove "Atender", mantém "Fechar")
      const newRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_claim')
          .setLabel(`✅ Atendido por ${interaction.user.username}`)
          .setStyle(ButtonStyle.Success)
          .setDisabled(true),
        new ButtonBuilder()
          .setCustomId('ticket_close')
          .setLabel('🔒 Fechar Ticket')
          .setStyle(ButtonStyle.Danger),
      );

      await interaction.update({ components: [newRow] });
      await interaction.channel.send({ embeds: [claimEmbed] });
      return;
    }

    // ─── Botão: Fechar Ticket ─────────────────────────────────────────────
    if (interaction.isButton() && interaction.customId === 'ticket_close') {
      const ticket = client.tickets.get(interaction.channel.id);
      if (!ticket) {
        return interaction.reply({ content: '❌ Ticket não encontrado.', ephemeral: true });
      }

      const adminRoleId = process.env.ADMIN_ROLE_ID;
      const isAdmin = interaction.member.permissions.has(PermissionFlagsBits.Administrator) ||
        (adminRoleId && interaction.member.roles.cache.has(adminRoleId));
      const isOwner = ticket.userId === interaction.user.id;

      if (!isAdmin && !isOwner) {
        return interaction.reply({
          content: '❌ Apenas a equipe ou o dono do ticket pode fechá-lo!',
          ephemeral: true,
        });
      }

      // Pede confirmação antes de fechar
      const confirmRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_close_confirm')
          .setLabel('✅ Confirmar Fechamento')
          .setStyle(ButtonStyle.Danger),
        new ButtonBuilder()
          .setCustomId('ticket_close_cancel')
          .setLabel('❌ Cancelar')
          .setStyle(ButtonStyle.Secondary),
      );

      await interaction.reply({
        content: '⚠️ Tem certeza que deseja fechar este ticket?',
        components: [confirmRow],
        ephemeral: true,
      });
      return;
    }

    // ─── Confirmar Fechamento ─────────────────────────────────────────────
    if (interaction.isButton() && interaction.customId === 'ticket_close_confirm') {
      await interaction.update({ content: '🔒 Fechando...', components: [] });
      await closeTicket(interaction.channel, interaction.user, client);
      return;
    }

    // ─── Cancelar Fechamento ──────────────────────────────────────────────
    if (interaction.isButton() && interaction.customId === 'ticket_close_cancel') {
      await interaction.update({ content: '✅ Fechamento cancelado.', components: [] });
      return;
    }
  },
};
