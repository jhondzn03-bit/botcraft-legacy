import config from '../../config.js'
import { getJson, truncate } from '../../lib/functions.js'

export default {
  name: 'wiki',
  alias: ['wikipedia'],
  category: 'herramientas',
  desc: 'Busca un artículo resumido en Wikipedia',
  usage: 'wiki <tema>',
  cooldown: 5,
  async run(m, { text, conn }) {
    if (!text) return m.reply('📚 Escribe el tema a buscar.\nEjemplo: *#wiki WhatsApp*')

    const summaryUrl = `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text)}?redirect=true`
    let data = null
    try {
      data = await getJson(summaryUrl, { timeout: 20000 })
    } catch {
      const search = await getJson(
        `https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(text)}&format=json&srlimit=1`,
        { timeout: 20000 }
      )
      const title = search?.query?.search?.[0]?.title
      if (title) {
        data = await getJson(
          `https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`,
          { timeout: 20000 }
        )
      }
    }

    if (!data?.extract) return m.reply('🔎 No encontré información sobre ese tema.')

    const caption = [
      `📚 *${data.title}*`,
      '',
      truncate(data.extract, 900),
      '',
      `🔗 ${data.content_urls?.desktop?.page || `https://es.wikipedia.org/wiki/${encodeURIComponent(data.title)}`}`,
      '',
      `— ${config.botName}`
    ].join('\n')

    if (data.thumbnail?.source) {
      await conn.sendMessage(m.chat, { image: { url: data.thumbnail.source }, caption }, { quoted: m.raw })
    } else {
      await m.reply(caption)
    }
  }
}
