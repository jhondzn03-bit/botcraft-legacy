/**
 * Descargas extra: Aptoide (APK), libros (Lectulandia), descarga genérica
 * (Cobalt), SoundCloud, Spotify (vía YouTube), GitHub y búsqueda de Instagram.
 */
import config from '../config.js'
import {
  firstUrl,
  formatBytes,
  getBuffer,
  getJson,
  truncate
} from './functions.js'
import { getYouTubeAudio } from './youtube.js'
import { resolveLink } from '../plugins/descargas/redes.js'
import { bookInfo, bookSearch } from '../vendor/dix-bot/src/scrapers/books.js'

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const aptoideSearch = async (query, limit = 3) => {
  const data = await getJson(
    `https://ws75.aptoide.com/api/7/apps/search?query=${encodeURIComponent(query)}&limit=${limit}`,
    { timeout: 20000 }
  )
  return data?.datalist?.list || []
}

const sendAptoideApp = async (m, app, conn) => {
  const size = formatBytes(Number(app.size || 0))
  const icon = app.icon
  const lines = [
    `📦 *${app.name || 'App'}*`,
    `🔖 Versión: *${app.file?.vername || '—'}*`,
    `📦 Tamaño: *${size}*`,
    `🏢 Desarrollador: *${app.developer?.name || '—'}*`,
    `📱 Paquete: \`${app.package || '—'}\``,
    `⬇️ Descarga: ${app.file?.path || app.file?.path_alt || '—'}`
  ]
  if (icon && conn?.sendMessage) {
    try {
      return await conn.sendMessage(m.chat, { image: { url: icon }, caption: lines.join('\n') }, { quoted: m.raw })
    } catch {
      return m.reply(lines.join('\n'))
    }
  }
  return m.reply(lines.join('\n'))
}

const bingInstagram = async (query, limit = 6) => {
  const response = await fetch(`https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=es`, {
    signal: AbortSignal.timeout(15000),
    headers: { 'user-agent': UA, 'accept-language': 'es-ES,es;q=0.9' }
  })
  if (!response.ok) throw new Error(`Bing respondió ${response.status}`)
  const html = await response.text()
  const results = []
  const blocks = html.match(/<li class="b_algo"[\s\S]*?<\/li>/g) || []
  for (const block of blocks) {
    const link = (block.match(/<h2[^>]*>\s*<a[^>]*href="([^"]+)"/) || [])[1] || ''
    const title = (block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || ''
    const snippet = (block.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [])[1]?.replace(/<[^>]+>/g, '').trim() || ''
    const url = link.replace(/&amp;/g, '&')
    if (url && !results.some((item) => item.url === url)) results.push({ title, url, snippet })
    if (results.length >= limit) break
  }
  return results
}

export const extraDownloads = async (command, m, ctx = {}) => {
  const { conn, text = '', prefix = '.' } = ctx
  const raw = String(text || '').trim()

  if (['aptoide', 'dlaptoide', 'dlmodapk', 'dlmodlatest'].includes(command)) {
    const query = raw || (command === 'dlmodlatest' ? 'mod menu' : '')
    if (!query) {
      return m.reply(`📦 Uso: *${prefix}${command} <nombre de la app>*\nEjemplo: *${prefix}aptoide whatsapp*`)
    }
    await m.reply(config.messages.wait)
    const apps = await aptoideSearch(query, command === 'aptoide' ? 1 : 2)
    if (!apps.length) return m.reply(`⚠️ No encontré apps para *${query}* en Aptoide.`)
    if (command === 'aptoide') return sendAptoideApp(m, apps[0], conn)
    return m.reply(
      [
        `📦 *APTOIDE: ${query}*`,
        '',
        ...apps.map(
          (app, index) =>
            `${index + 1}. *${app.name}* (${app.file?.vername || '—'})\n   ⬇️ ${app.file?.path || app.file?.path_alt || '—'}`
        )
      ].join('\n')
    )
  }

  if (['biblioteca', 'buscalibro', 'libro'].includes(command)) {
    if (!raw) return m.reply(`📚 Uso: *${prefix}${command} <título o autor>*\nEjemplo: *${prefix}libro el principito*`)
    await m.reply('📚 Buscando libros...')
    try {
      if (/^https?:\/\//i.test(raw)) {
        const info = await bookInfo(raw)
        return m.reply(
          [
            `📚 *${info.title || 'Libro'}*`,
            '',
            `✍️ Autor: *${info.author || 'Desconocido'}*`,
            info.genre ? `🏷️ Género: *${info.genre}*` : '',
            info.year ? `📅 Año: *${info.year}*` : '',
            info.description ? `\n${truncate(info.description, 700)}` : '',
            info.download ? `\n⬇️ Descarga: ${info.download}` : ''
          ]
            .filter(Boolean)
            .join('\n')
        )
      }
      const results = await bookSearch(raw, 6)
      return m.reply(
        [
          `📚 *LIBROS: ${raw}*`,
          '',
          ...results.map(
            (book, index) =>
              `${index + 1}. *${book.title}*\n   ✍️ ${book.author}${book.genre ? ` · ${book.genre}` : ''}\n   🔗 ${book.url}`
          )
        ].join('\n')
      )
    } catch (error) {
      return m.reply(`⚠️ No pude buscar libros: ${String(error.message || error).slice(0, 160)}`)
    }
  }

  if (command === 'download') {
    const link = firstUrl(raw)
    if (!link) return m.reply(`⬇️ Envía un enlace para descargar.\nEjemplo: *${prefix}download https://...*`)
    const wantsAudio = /\b(audio|mp3|musica|música)\b/i.test(raw)
    await m.reply(config.messages.wait)
    const media = await resolveLink(link, wantsAudio)
    const response = await fetch(media.url, { signal: AbortSignal.timeout(90000) })
    if (!response.ok) throw new Error('No pude descargar el archivo.')
    const buffer = Buffer.from(await response.arrayBuffer())
    const title = String(media.title || 'archivo').replace(/[^\w\s-]/g, '').slice(0, 60) || 'archivo'
    if (wantsAudio) {
      return conn.sendMessage(
        m.chat,
        { audio: buffer, mimetype: 'audio/mpeg', fileName: `${title}.mp3`, ptt: false },
        { quoted: m.raw }
      )
    }
    return conn.sendMessage(
      m.chat,
      {
        video: buffer,
        mimetype: 'video/mp4',
        fileName: `${title}.mp4`,
        caption: `⬇️ *${title}*\n📦 ${formatBytes(buffer.length)}`
      },
      { quoted: m.raw }
    )
  }

  if (command === 'sc') {
    const link = firstUrl(raw)
    if (!link || !/soundcloud\.com/i.test(link)) {
      return m.reply(`🎧 Envía un enlace de SoundCloud.\nEjemplo: *${prefix}sc https://soundcloud.com/...*`)
    }
    await m.reply(config.messages.wait)
    const media = await resolveLink(link, true)
    const response = await fetch(media.url, { signal: AbortSignal.timeout(90000) })
    if (!response.ok) throw new Error('No pude descargar el audio de SoundCloud.')
    const buffer = Buffer.from(await response.arrayBuffer())
    return conn.sendMessage(
      m.chat,
      { audio: buffer, mimetype: 'audio/mpeg', fileName: `${String(media.title || 'soundcloud').slice(0, 60)}.mp3`, ptt: false },
      { quoted: m.raw }
    )
  }

  if (command === 'spotify') {
    if (!raw) return m.reply(`🎵 Uso: *${prefix}spotify <canción o enlace>*`)
    let query = raw
    const link = firstUrl(raw)
    if (link && /spotify\.com/i.test(link)) {
      try {
        const data = await getJson(`https://open.spotify.com/oembed?url=${encodeURIComponent(link)}`, { timeout: 12000 })
        if (data?.title) query = `${data.title} ${data.author_name || ''}`.trim()
      } catch {
        /* busca el enlace tal cual */
      }
    }
    await m.reply(config.messages.wait)
    const video = await getYouTubeAudio(query)
    let audio = video.buffer
    try {
      const { toMp3 } = await import('./sticker.js')
      audio = await toMp3(video.buffer)
    } catch {
      audio = video.buffer
    }
    return conn.sendMessage(
      m.chat,
      {
        audio,
        mimetype: 'audio/mpeg',
        fileName: `${String(video.title || 'spotify').replace(/[^\w\s-]/g, '').slice(0, 60)}.mp3`,
        ptt: false
      },
      { quoted: m.raw }
    )
  }

  if (command === 'git' || command === 'gitclone') {
    const match = raw.match(/(?:github\.com\/)?([\w.-]+)\/([\w.-]+)/i)
    if (!match) return m.reply(`🐙 Uso: *${prefix}${command} usuario/repositorio*\nEjemplo: *${prefix}${command} jhondzn03-bit/botcraft-legacy*`)
    const repo = `${match[1]}/${match[2].replace(/\.git$/, '')}`
    let data
    try {
      data = await getJson(`https://api.github.com/repos/${repo}`, { timeout: 15000 })
    } catch {
      return m.reply(`⚠️ No encontré el repositorio *${repo}* en GitHub.`)
    }
    const info = [
      `🐙 *${data.full_name}*`,
      '',
      data.description ? `📝 ${data.description}` : '',
      `⭐ Estrellas: *${data.stargazers_count ?? 0}*`,
      `🍴 Forks: *${data.forks_count ?? 0}*`,
      `🧠 Lenguaje: *${data.language || '—'}*`,
      data.license?.name ? `📄 Licencia: *${data.license.name}*` : '',
      `🌿 Rama: *${data.default_branch || 'main'}*`,
      `🔗 ${data.html_url}`
    ]
      .filter(Boolean)
      .join('\n')
    if (command === 'git') return m.reply(info)
    await m.reply(config.messages.wait)
    const url = `https://github.com/${repo}/archive/refs/heads/${data.default_branch || 'main'}.zip`
    const buffer = await getBuffer(url, { timeout: 120000, maxMb: 40 })
    return conn.sendMessage(
      m.chat,
      {
        document: buffer,
        mimetype: 'application/zip',
        fileName: `${match[2].replace(/\.git$/, '')}-${data.default_branch || 'main'}.zip`,
        caption: `📦 ${data.full_name}\n📦 ${formatBytes(buffer.length)}`
      },
      { quoted: m.raw }
    )
  }

  if (command === 'igsearch') {
    if (!raw) return m.reply(`🔎 Uso: *${prefix}igsearch <nombre o usuario>*`)
    await m.reply('🔎 Buscando en Instagram...')
    const results = await bingInstagram(`site:instagram.com ${raw}`)
    if (!results.length) return m.reply('⚠️ No encontré resultados de Instagram.')
    return m.reply(
      [
        `🔎 *INSTAGRAM: ${raw}*`,
        '',
        ...results.slice(0, 6).map((item, index) => `${index + 1}. *${item.title || item.url}*\n${item.url}`)
      ].join('\n')
    )
  }

  if (command === 'igstalk') {
    const username = raw.replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0]
    if (!username) return m.reply(`🔎 Uso: *${prefix}igstalk <usuario>*`)
    await m.reply('🔎 Consultando perfil de Instagram...')
    const results = await bingInstagram(`site:instagram.com/${username}`, 3)
    if (!results.length) {
      return m.reply(`⚠️ No pude obtener el perfil de *${username}*.\n\n🔗 https://www.instagram.com/${username}/`)
    }
    const best = results[0]
    return m.reply(
      [
        `📸 *INSTAGRAM: @${username}*`,
        '',
        best.title ? `👤 ${best.title}` : '',
        best.snippet ? `📝 ${best.snippet}` : '',
        `🔗 https://www.instagram.com/${username}/`
      ]
        .filter(Boolean)
        .join('\n')
    )
  }

  return m.reply(`⚠️ Comando *${command}* no reconocido.`)
}
