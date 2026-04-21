const { REST, Routes, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, AttachmentBuilder } = require('discord.js');
const { TICKET_TYPES } = require('../utils/ticketConfig');
const path = require('path');
const fs = require('fs');

async function postPanel(channel) {
  const messages = await channel.messages.fetch({ limit: 20 });
  const botMessages = messages.filter(m => m.author.id === channel.client.user.id);
  for (const msg of botMessages.values()) {
    await msg.delete().catch(() => {});
  }

  const embed = new EmbedBuilder()
    .setColor(0x5865F2)
    .setTitle('☪「𝔾𝕍 𝕀𝕟𝕗𝕚𝕟𝕚𝕥𝕪」☪')
    .setImage('attachment://banner_ticket.png')
    .setDescription('Selecione uma categoria abaixo para abrir seu ticket.\nNossa equipe irá te atender o mais rápido possível!')
    .setFooter({ text: '• Sistema de Tickets' });

  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId('ticket_select')
    .setPlaceholder('📋 OPÇÕES — Selecione o tipo de ticket')
    .addOptions(TICKET_TYPES.map(type => ({
      label: type.label, description: type.description, value: type.value, emoji: type.emoji,
    })));

  await channel.send({
    files: [new AttachmentBuilder(path.join(__dirname, '../assets/banner_ticket.png'))],
    embeds: [embed],
    components: [new ActionRowBuilder().addComponents(selectMenu)],
  });
  console.log(`✅ Painel postado em #${channel.name}`);
}

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    console.log(`✅ Bot online como ${client.user.tag}`);
    const commands = [];
    const commandsPath = path.join(__dirname, '../commands');
    for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
      const command = require(path.join(commandsPath, file));
      if (command.data) commands.push(command.data.toJSON());
    }
    const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);
    try {
      console.log('🔄 Registrando slash commands...');
      await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
      console.log(`✅ ${commands.length} comando(s) registrado(s) com sucesso!`);
    } catch (err) { console.error('❌ Erro ao registrar comandos:', err); }

    const panelChannelId = process.env.PANEL_CHANNEL_ID;
    if (panelChannelId) {
      const channel = client.channels.cache.get(panelChannelId);
      if (channel) await postPanel(channel).catch(err => console.error('❌ Erro ao postar painel:', err));
      else console.warn('⚠️ PANEL_CHANNEL_ID não encontrado. Verifique o .env');
    }
    client.user.setActivity('Bot do universo 𝔾𝕍 𝕀𝕟𝕗𝕚𝕟𝕚𝕥𝕪', { type: 3 });
  },
};