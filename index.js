require('dotenv').config();

const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, getVoiceConnection } = require('@discordjs/voice');
const play = require('play-dl');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

const PREFIX = '!';

client.once('ready', () => {
    console.log(`Bot ${client.user.tag} đã sẵn sàng!`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.content.startsWith(PREFIX)) return;

    const args = message.content.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'play') {
        const url = args[0];
        if (!url) return message.reply('Nhập link YouTube!');

        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('Bạn phải vào voice!');

        try {
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
            });

            message.channel.send("🎵 Đang phát...");

            const stream = await play.stream(url);
            const resource = createAudioResource(stream.stream, { inputType: stream.type });

            const player = createAudioPlayer();
            connection.subscribe(player);

            player.play(resource);

            player.on(AudioPlayerStatus.Playing, () => {
                message.channel.send("▶️ Đang phát nhạc!");
            });

            player.on('error', err => {
                console.log(err);
                message.channel.send("❌ Lỗi phát nhạc");
            });

        } catch (err) {
            console.log(err);
            message.channel.send("❌ Không phát được");
        }
    }

    if (command === 'stop') {
        const connection = getVoiceConnection(message.guild.id);
        if (connection) {
            connection.destroy();
            message.reply("⏹️ Đã dừng");
        }
    }
});

client.login(process.env.TOKEN);
