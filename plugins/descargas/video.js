import config from '../../config.js'
import { formatBytes, formatDuration } from '../../lib/functions.js'
import { getYouTubeVideo } from '../../lib/youtube.js'

export default {
  name: 'video',
  alias: ['ytmp4', 'mp4', 'yt'],
  category: 'descargas',
  desc: 'Busca un video en YouTube y lo envía en formato MP4',
  usage: 'video <nombre o enlace>',
  cooldown: 20,
  async run(m, { text, conn }) {
    if (!text) return m.reply('🎬 Escribe el nombre o el enlace del video.\nEjemplo: *#video gatos graciosos*')

    await m.reply(config.messages.wait)
    const video = await getYouTubeVideo(text)

    await conn.sendMessage(
      m.chat,
      {
        video: video.buffer,
        mimetype: 'video/mp4',
        fileName: `${video.title.replace(/[^\w\s-]/g, '').slice(0, 60)}.mp4`,
        caption: [
          `🎬 *${config.botName}*`,
          '',
          `📌 *Título*: ${video.title}`,
          `⏱️ *Duración*: ${video.duration || formatDuration(video.seconds)}`,
          `🔗 ${video.url}`
        ].join('\n')
      },
      { quoted: m.raw }
    )

    await m.reply(`✅ Enviado (${formatBytes(video.buffer.length)}).`)
  }
}
