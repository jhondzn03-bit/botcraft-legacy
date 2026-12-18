import config from '../../config.js'
import { firstUrl, formatBytes, getBuffer, getJson } from '../../lib/functions.js'

const providers = () =>
  [...new Set([config.downloads.tiktokApi, 'https://tikwm.com/api/'].filter(Boolean).map((url) => String(url).replace(/\/?$/, '/')))]

export default {
  name: 'tiktok',
  alias: ['tt', 'ttdl'],
  category: 'descargas',
  desc: 'Descarga un video de TikTok sin marca de agua',
  usage: 'tiktok <enlace>',
  cooldown: 15,
  async run(m, { text, conn }) {
    const link = firstUrl(text)
    if (!link || !/tiktok\.com|vt\.tiktok\.com/i.test(link)) {
      return m.reply('🎵 Envía un enlace de TikTok.\nEjemplo: *#tiktok https://www.tiktok.com/@user/video/123*')
    }

    await m.reply(config.messages.wait)

    let data = null
    for (const base of providers()) {
      try {
        const result = await getJson(
          `${base}?url=${encodeURIComponent(link)}&hd=1`,
          { timeout: 30000 }
        )
        if (result?.code === 0 && result.data) {
          data = result.data
          break
        }
      } catch {
        data = null
      }
    }
    if (!data) throw new Error('No pude obtener el video de TikTok. Intenta de nuevo en unos segundos.')

    const rawUrl = data.hdplay || data.play
    if (!rawUrl) throw new Error('TikTok no devolvió un enlace de video válido.')

    const videoUrl = rawUrl.startsWith('http') ? rawUrl : `https://www.tikwm.com${rawUrl}`
    const buffer = await getBuffer(videoUrl)

    await conn.sendMessage(
      m.chat,
      {
        video: buffer,
        mimetype: 'video/mp4',
        fileName: `tiktok-${data.id || Date.now()}.mp4`,
        caption: [
          `🎵 *${config.botName}*`,
          '',
          `📌 ${data.title || 'TikTok'}`,
          `👤 ${data.author?.nickname || data.author?.unique_id || 'Desconocido'}`,
          `⏱️ ${data.duration || 0}s`,
          `📦 ${formatBytes(buffer.length)}`
        ].join('\n')
      },
      { quoted: m.raw }
    )
  }
}
