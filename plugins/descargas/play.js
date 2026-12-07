import config from '../../config.js'
import { formatBytes, formatDuration } from '../../lib/functions.js'
import { getYouTubeAudio } from '../../lib/youtube.js'
import { toMp3 } from '../../lib/sticker.js'

export default {
  name: 'play',
  alias: ['ytmp3', 'audio', 'musica'],
  category: 'descargas',
  desc: 'Busca una canción en YouTube y la envía como audio',
  usage: 'play <nombre o enlace>',
  cooldown: 15,
  async run(m, { text, conn }) {
    if (!text) return m.reply('🎵 Escribe el nombre o el enlace de la canción.\nEjemplo: *#play bad bunny*')

    await m.reply(config.messages.wait)
    const video = await getYouTubeAudio(text)

    await conn.sendMessage(
      m.chat,
      {
        image: { url: video.thumbnail },
        caption: [
          `🎵 *${config.botName}*`,
          '',
          `📌 *Título*: ${video.title}`,
          `⏱️ *Duración*: ${video.duration || formatDuration(video.seconds)}`,
          `👤 *Canal*: ${video.author}`,
          `📦 *Tamaño*: ${formatBytes(video.buffer.length)}`,
          `🔗 ${video.url}`
        ].join('\n')
      },
      { quoted: m.raw }
    )

    let audio = video.buffer
    try {
      audio = await toMp3(video.buffer)
    } catch {
      audio = video.buffer
    }

    await conn.sendMessage(
      m.chat,
      {
        audio,
        mimetype: 'audio/mpeg',
        fileName: `${video.title.replace(/[^\w\s-]/g, '').slice(0, 60)}.mp3`,
        ptt: false
      },
      { quoted: m.raw }
    )
  }
}
