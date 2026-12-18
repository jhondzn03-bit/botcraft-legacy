import config from '../../config.js'
import { getJson, truncate } from '../../lib/functions.js'

const directSummary = async (lang, title) => {
  const data = await getJson(
    `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}?redirect=true`,
    { timeout: 20000 }
  )
  return data?.extract ? data : null
}

const summaryOf = async (lang, topic) => {
  // 1) Intenta el resumen directo (más rápido y sin límite de búsqueda).
  try {
    const data = await directSummary(lang, topic)
    if (data) return data
  } catch {
    /* puede ser un tema con otro título: se busca abajo */
  }

  // 2) Busca el título correcto y pide su resumen.
  try {
    const search = await getJson(
      `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&format=json&srlimit=1`,
      { timeout: 20000 }
    )
    const title = search?.query?.search?.[0]?.title
    if (title) return await directSummary(lang, title)
  } catch {
    /* se prueba el siguiente idioma */
  }
  return null
}

export default {
  name: 'wiki',
  alias: ['wikipedia'],
  category: 'herramientas',
  desc: 'Busca un artículo resumido en Wikipedia',
  usage: 'wiki <tema>',
  cooldown: 5,
  async run(m, { text, conn }) {
    if (!text) return m.reply('📚 Escribe el tema a buscar.\nEjemplo: *#wiki WhatsApp*')

    let data = null
    for (const lang of ['es', 'en']) {
      try {
        data = await summaryOf(lang, text)
      } catch {
        data = null
      }
      if (data) break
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
