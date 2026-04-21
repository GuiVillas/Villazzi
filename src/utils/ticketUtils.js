const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  PermissionFlagsBits,
  ChannelType,
} = require('discord.js');
const { TICKET_TYPES } = require('./ticketConfig');

/**
 * Cria um canal de ticket para o usuário
 */
async function createTicketChannel(guild, user, ticketType, client) {
  const config = TICKET_TYPES.find(t => t.value === ticketType);
  if (!config) throw new Error('Tipo de ticket inválido');

  const categoryId = process.env.TICKET_CATEGORY_ID;
  const adminRoleId = process.env.ADMIN_ROLE_ID;

  // Nome do canal: ticket-tipo-username
  const channelName = `${config.emoji}-${config.label.toLowerCase()}-${user.username}`
    .replace(/[^a-z0-9\-]/gi, '')
    .toLowerCase()
    .slice(0, 40);

  // Permissões do canal
  const permissionOverwrites = [
    {
      id: guild.id, // @everyone não vê
      deny: [PermissionFlagsBits.ViewChannel],
    },
    {
      id: user.id, // Dono do ticket vê
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
      ],
    },
  ];

  // Cargo de admin/suporte vê
  if (adminRoleId) {
    permissionOverwrites.push({
      id: adminRoleId,
      allow: [
        PermissionFlagsBits.ViewChannel,
        PermissionFlagsBits.SendMessages,
        PermissionFlagsBits.ReadMessageHistory,
        PermissionFlagsBits.AttachFiles,
        PermissionFlagsBits.ManageMessages,
      ],
    });
  }

  // Cria o canal
  const channel = await guild.channels.create({
    name: channelName,
    type: ChannelType.GuildText,
    parent: categoryId || null,
    permissionOverwrites,
    topic: `Ticket de ${user.tag} | Tipo: ${config.label}`,
  });

  // Salva o ticket no Map
  client.tickets.set(channel.id, {
    userId: user.id,
    type: ticketType,
    claimed: false,
    claimedBy: null,
    openedAt: new Date(),
  });

  // Embed de boas-vindas no canal
  const welcomeEmbed = new EmbedBuilder()
    .setColor(config.color)
    .setTitle(config.title)
    .setDescription(
      `Olá, ${user}! 👋\n\n` +
      `Seu ticket foi aberto com sucesso.\n` +
      `Descreva seu problema ou solicitação e nossa equipe irá te atender em breve.\n\n` +
      `**Tipo:** ${config.label}\n` +
      `**Aberto em:** <t:${Math.floor(Date.now() / 1000)}:F>`
    )
    .setThumbnail(user.displayAvatarURL())
    .setFooter({ text: 'Universe Blox Ticket' });

  // Botões de ação
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('ticket_claim')
      .setLabel('📋 Atender')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId('ticket_close')
      .setLabel('🔒 Fechar Ticket')
      .setStyle(ButtonStyle.Danger),
  );

  await channel.send({
    content: adminRoleId ? `<@&${adminRoleId}> | ${user}` : `${user}`,
    embeds: [welcomeEmbed],
    components: [row],
  });

  return channel;
}

/**
 * Fecha um ticket (deleta o canal após 5 segundos)
 */
async function closeTicket(channel, closedBy, client) {
  const ticket = client.tickets.get(channel.id);

  const closeEmbed = new EmbedBuilder()
    .setColor(0xED4245)
    .setTitle('🔒 Ticket Fechado')
    .setDescription(
      `Este ticket foi fechado por ${closedBy}.\n` +
      `O canal será deletado em **5 segundos**.`
    )
    .setTimestamp();

  await channel.send({ embeds: [closeEmbed] });

  // Log no canal de logs
  const logChannelId = process.env.LOG_CHANNEL_ID;
  if (logChannelId && ticket) {
    const logChannel = channel.guild.channels.cache.get(logChannelId);
    if (logChannel) {
      const user = await channel.guild.members.fetch(ticket.userId).catch(() => null);
      const logEmbed = new EmbedBuilder()
        .setColor(0xED4245)
        .setTitle('📋 Ticket Fechado')
        .addFields(
          { name: 'Canal', value: `#${channel.name}`, inline: true },
          { name: 'Tipo', value: ticket.type, inline: true },
          { name: 'Usuário', value: user ? `${user.user.tag}` : 'Desconhecido', inline: true },
          { name: 'Atendido por', value: ticket.claimedBy ? `<@${ticket.claimedBy}>` : 'Ninguém', inline: true },
          { name: 'Fechado por', value: `${closedBy}`, inline: true },
        )
        .setTimestamp();
      await logChannel.send({ embeds: [logEmbed] });
    }
  }

  // Remove do Map e deleta o canal
  client.tickets.delete(channel.id);
  setTimeout(() => channel.delete().catch(() => {}), 5000);
}

module.exports = { createTicketChannel, closeTicket };
