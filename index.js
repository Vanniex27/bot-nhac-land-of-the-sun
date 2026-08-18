const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const { DisTube } = require('distube');
const { SoundCloudPlugin } = require('@distube/soundcloud');
const { SpotifyPlugin } = require('@distube/spotify');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

// Khởi tạo DisTube song song 2 lõi SoundCloud và Spotify sạch lỗi phiên bản
const distube = new DisTube(client, {
    plugins: [
        new SoundCloudPlugin(),
        new SpotifyPlugin()
    ]
});

client.on('clientReady', () => {
    console.log(`🤖 Bot LAND OF THE SUN (SoundCloud + Spotify) đã hoạt động: ${client.user.tag}`);
});

distube.on('playSong', (queue, song) => {
    const playEmbed = new EmbedBuilder()
        .setColor('#E67E22')
        .setTitle('🎶 Đang phát nhạc')
        .setDescription(`[${song.name}](${song.url})`)
        .setThumbnail(song.thumbnail || null);

    queue.textChannel.send({ embeds: [playEmbed] });
});

client.on('messageCreate', async (message) => {
    if (message.author.bot || !message.guild) return;

    // Menu Trợ Giúp (.help hoặc .music)
    if (message.content === '.help' || message.content === '.music') {
        const musicEmbed = new EmbedBuilder()
            .setColor('#E67E22') 
            .setTitle('🎵 LAND OF THE SUN')
            .addFields(
                { name: '`.play <tên bài hát>`', value: 'Tìm và phát nhạc mượt mà từ SoundCloud.', inline: false },
                { name: '`.play <link_spotify>`', value: 'Dán đường link bài hát/playlist từ Spotify để phát nhạc.', inline: false },
                { name: '`.stop`', value: 'Tắt nhạc và cho bot rời phòng thoại.', inline: false }
            );

        return message.channel.send({ embeds: [musicEmbed] });
    }

    // Lệnh Phát Nhạc .play
    if (message.content.startsWith('.play ')) {
        const args = message.content.slice(6).trim();
        if (!args) return message.reply('❌ Vui lòng nhập tên bài hát hoặc đường link!');

        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ Bạn phải vào một phòng thoại trước!');

        try {
            await message.channel.send(`🔍 Đang quét dữ liệu hệ thống: **${args}**...`);
            
            await distube.play(voiceChannel, args, {
                textChannel: message.channel,
                member: message.member,
                message: message
            });

        } catch (error) {
            console.error(error);
            message.reply('❌ Đã xảy ra lỗi hệ thống khi phát nhạc!');
        }
    }

    // Lệnh Tắt Nhạc .stop
    if (message.content === '.stop') {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ Bạn phải ở trong phòng thoại để tắt nhạc!');

        try {
            await distube.stop(message);
            const stopEmbed = new EmbedBuilder()
                .setColor('#E67E22')
                .setDescription('⏹️ Đã tắt nhạc.');
            await message.channel.send({ embeds: [stopEmbed] });
        } catch (error) {
            message.reply('❌ Bot hiện không phát nhạc hoặc không ở trong phòng.');
        }
    }
});

// Hãy điền chính xác Token bot của bạn vào đây
client.login(process.env.TOKEN);
