import config from '../../config.js'
import { getBuffer, getJson, truncate } from '../../lib/functions.js'

const helpText = () =>
  [
    `🌸 *${config.botName} — AV1 ANIME*`,
    '',
    'Buscador y descargador de anime (AnimeAV1).',
    '',
    '• *.av1 <nombre>* — buscar anime',
    '• *.av1 info <slug>* — ficha del anime',
    '• *.av1 <slug> <episodio>* — enlaces de descarga',
    '• *.av1 dl <slug> <episodio>* — igual que arriba',
    '• *.av1 latest* — últimos episodios',
    '',
    'Ejemplo: *.av1 naruto* → *.av1 naruto 1*'
  ].join('\n')

const apiBase = () => String(config.downloads.animeApi || 'https://animeav1.ahmedrangel.com').replace(/\/+$/, '')
const fetchJson = (path) => getJson(`${apiBase()}${path}`, { timeout: 25000 })

const clean = (value = '') => String(value).replace(/\s+/g, ' ').trim()

export default {
  name: 'av1',
  alias: ['animeav1', 'anime1v'],
  category: 'descargas',
  desc: 'Busca animes y obtiene enlaces de descarga de episodios',
  usage: 'av1 <nombre> · av1 info <slug> · av1 <slug> <episodio> · av1 latest',
  cooldown: 8,
  async run(m, { args, text, conn }) {
    const tokens = (args || []).filter(Boolean)
    const first = (tokens[0] || '').toLowerCase()

    if (!tokens.length || first === 'ayuda' || first === 'help') return m.reply(helpText())

    try {
      if (first === 'latest' || first === 'nuevos' || first === 'recientes') {
        const result = await fetchJson('/api/list/latest-episodes')
        const list = Array.isArray(result?.data) ? result.data : Array.isArray(result) ? result : []
        if (!list.length) return m.reply('❌ No hay episodios recientes por ahora.')
        const lines = list.slice(0, 10).map((item, index) => {
          const slug = String(item.slug || '').replace(new RegExp(`-${item.number}$`), '')
          return `${index + 1}. *${clean(item.title)}* — Ep. ${item.number}\n   ${item.url || ''}\n   ▸ .av1 ${slug} ${item.number}`
        })
        return m.reply([`🆕 *Últimos episodios* · ${config.botName}`, '', ...lines].join('\n'))
      }

      if (first === 'info' && tokens[1]) {
        const slug = tokens[1]
        const result = await fetchJson(`/api/anime/${encodeURIComponent(slug)}`)
        const data = result?.data
        if (!result?.success || !data) {
          return m.reply(`❌ No encontré el anime *${slug}*.\nBusca primero con *.av1 nombre*.`)
        }
        const caption = [
          `🌸 *${clean(data.title)}*`,
          '',
          `▸ Tipo: ${data.type || '—'}`,
          `▸ Estado: ${data.status || '—'}`,
          `▸ Año: ${data.year || '—'}`,
          `▸ Nota: ${data.rating || '—'}`,
          `▸ Episodios: ${Array.isArray(data.episodes) ? data.episodes.length : '—'}`,
          data.genres?.length ? `▸ Géneros: ${data.genres.join(', ')}` : '',
          '',
          clean(data.synopsis) ? truncate(clean(data.synopsis), 600) : '',
          '',
          `🔗 ${data.url || `https://animeav1.com/media/${data.slug}`}`,
          `▶️ Descargar: *.av1 ${data.slug} 1*`
        ]
          .filter(Boolean)
          .join('\n')

        if (data.cover) {
          const cover = await getBuffer(data.cover, { timeout: 20000 }).catch(() => null)
          if (cover) {
            await conn.sendMessage(m.chat, { image: cover, caption }, { quoted: m.raw })
            return
          }
        }
        return m.reply(caption)
      }

      let slug = ''
      let episode = ''
      let rest = tokens
      if (['dl', 'descargar', 'ep', 'episodio'].includes(first) && tokens.length >= 3) {
        rest = tokens.slice(1)
      }
      if (rest.length >= 2 && /^\d+$/.test(rest[1])) {
        slug = rest[0]
        episode = rest[1]
      }

      if (slug) {
        const result = await fetchJson(`/api/anime/${encodeURIComponent(slug)}/${encodeURIComponent(episode)}`)
        const data = result?.data
        if (!result?.success || !data) {
          return m.reply(`❌ No encontré el episodio *${episode}* de *${slug}*.`)
        }
        const downloads = Array.isArray(data.downloads) ? data.downloads : []
        if (!downloads.length) {
          return m.reply(`ℹ️ *${data.title || `Episodio ${episode}`}* no tiene enlaces de descarga disponibles.`)
        }
        const lines = downloads.slice(0, 16).map((item) => `▸ *${item.name || 'Servidor'}* (${item.type || 'SUB'}): ${item.url}`)
        return m.reply(
          [
            `📥 *${clean(data.title || `Episodio ${episode}`)}*`,
            `🎬 ${slug} · Episodio ${data.number || episode}`,
            '',
            ...lines,
            '',
            '_Abre el enlace en tu navegador para descargar._'
          ].join('\n')
        )
      }

      const query = text || ''
      const result = await fetchJson(`/api/search?query=${encodeURIComponent(query)}`)
      const media = Array.isArray(result?.data?.media) ? result.data.media : []
      if (!result?.success || !media.length) {
        return m.reply(`❌ No encontré animes con *${query}*.\nPrueba con otro nombre.`)
      }
      const lines = media.slice(0, 8).map(
        (item, index) =>
          `${index + 1}. *${clean(item.title)}*${item.type ? ` (${item.type})` : ''}\n   ▸ .av1 info ${item.slug}\n   ▸ .av1 ${item.slug} 1`
      )
      return m.reply(
        [
          `🔎 *Resultados para:* ${query}`,
          '',
          ...lines,
          '',
          '_Usa el slug con .av1 info o .av1 <slug> <episodio>._'
        ].join('\n')
      )
    } catch (error) {
      return m.reply(`❌ No pude consultar AV1: ${error.message}`)
    }
  }
}
