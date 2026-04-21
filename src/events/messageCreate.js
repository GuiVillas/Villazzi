const { PermissionFlagsBits, EmbedBuilder } = require('discord.js')

module.exports = {
    name: 'messageCreate',
    async execute(message, client) {
        if (message.author.bot) {return;}
        if (!message.content.startsWith('+')) {return;}

        const command = message.content.slice(1).split(' ');

        if (command[0] === 'trancar') {
            let reply;
            let embed;
            const role = message.guild.roles.everyone;

            if (message.channel.permissionOverwrites.cache.get(role.id)?.deny.has(PermissionFlagsBits.SendMessages)) {
                embed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle('❌ Canal já está travado!')
                    .addFields(
                        { name: 'Canal', value: `${message.channel}`, inline: true },
                        { name: 'Por', value: `${message.author}`, inline: true },
                    )
                    .setTimestamp();
                
                if (command[1] === '-') {
                    message.delete();
                    reply = await message.channel.send({ embeds: [embed]});
                    setTimeout(() => reply.delete(), 5000);
                } else {
                    reply = await message.channel.send({ embeds: [embed]});
                }
                return;
            }
            
            await message.channel.permissionOverwrites.edit(role, {SendMessages: false});

            embed = new EmbedBuilder()
                    .setColor(0x57F287)
                    .setTitle('✅ Canal já está travado!')
                    .addFields(
                        { name: 'Canal', value: `${message.channel}`, inline: true },
                        { name: 'Por', value: `${message.author}`, inline: true },
                    )
                    .setTimestamp();

            reply = await message.channel.send({ embeds: [embed]});
            
            if (command[1] === '-') {
                await message.delete();
                setTimeout(() => reply.delete(), 5000);
            }
        }
        
        if (command[0] === 'abrir') {
            let reply;
            const role = message.guild.roles.everyone;
            
            if (!message.channel.permissionOverwrites.cache.get(role.id)?.deny.has(PermissionFlagsBits.SendMessages)) {
                embed = new EmbedBuilder()
                    .setColor(0xED4245)
                    .setTitle('❌ Canal já está aberto!')
                    .addFields(
                        { name: 'Canal', value: `${message.channel}`, inline: true },
                        { name: 'Por', value: `${message.author}`, inline: true },
                    )
                    .setTimestamp();
                
                if (command[1] === '-') {
                    message.delete();
                    reply = await message.channel.send({ embeds: [embed]});
                    setTimeout(() => reply.delete(), 5000);
                } else {
                    reply = await message.channel.send({ embeds: [embed]});
                }
                return;
            }

            await message.channel.permissionOverwrites.edit(role, {SendMessages: true});

            embed = new EmbedBuilder()
                    .setColor(0x57F287)
                    .setTitle('✅ Canal aberto com sucesso!')
                    .addFields(
                        { name: 'Canal', value: `${message.channel}`, inline: true },
                        { name: 'Por', value: `${message.author}`, inline: true },
                    )
                    .setTimestamp();
            
            reply = await message.channel.send({ embeds: [embed]});
            
            if (command[1] === '-') {
                await message.delete();
                setTimeout(() => reply.delete(), 5000);
            }
        }
    },
}