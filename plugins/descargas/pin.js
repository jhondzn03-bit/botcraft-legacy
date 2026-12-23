import { pinimg } from '../../vendor/dix-bot/src/scrapers/zen/pinterest.js'

async function sendAlbum(conn, jid, urls, options = {}) {
  const album = conn.generateWAMessageFromContent(jid, {
    albumMessage: {
      expectedImageCount: urls.length,
      ...(options.quoted ? {
        contextInfo: {
          stanzaId: options.quoted.key.id,
          participant: options.quoted.key.participant || options.quoted.key.remoteJid,
          quotedMessage: options.quoted.message
        }
      } : {})
    }
  }, {})

  await conn.relayMessage(jid, album.message, { messageId: album.key.id })

  await Promise.all(urls.map(async (url, i) => {
    const msg = await conn.generateWAMessage(jid, {
      image: { url },
      ...(i === 0 ? { caption: options.caption || '' } : {})
    }, { upload: conn.waUploadToServer })

    msg.message.messageContextInfo = {
      messageAssociation: { associationType: 1, parentMessageKey: album.key }
    }

    return conn.relayMessage(jid, msg.message, { messageId: msg.key.id })
  }))
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function buscarBing(query, limit = 6) {
  const axios = (await import('axios')).default
  const res = await axios.get('https://www.bing.com/images/search', {
    params: { q: query, form: 'HDRSC2' },
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36' },
    timeout: 15000
  })
  const html = String(res.data || '')
  const matches = [...html.matchAll(/murl&quot;:&quot;([^&]+?)&quot;/g)]
  const urls = []
  const seen = new Set()
  for (const m of matches) {
    let url = ''
    try { url = decodeURIComponent(m[1].replace(/&amp;/g, '&')) } catch (_) { url = m[1].replace(/&amp;/g, '&') }
    if (!url || seen.has(url)) continue
    seen.add(url)
    urls.push(url)
    if (urls.length >= limit) break
  }
  // Fallback al patrón antiguo por si Bing cambia el formato.
  if (!urls.length) {
    const legacy = [...html.matchAll(/https:\/\/th\.bing\.com\/th\/id\/[^"']+/g)]
    for (const m of legacy) {
      let url = m[0].replace(/&amp;/g, '&')
      if (seen.has(url)) continue
      seen.add(url)
      urls.push(url)
      if (urls.length >= limit) break
    }
  }
  return urls
}

export default {
  name: 'pin',
  alias: ['pinterest', 'pinimg'],
  category: 'descargas',
  desc: 'Busca imágenes en Pinterest',
  usage: 'pin <texto>',
  cooldown: 0,
  async run(m, { conn, text, args }) {
    const query = String(text || (Array.isArray(args) ? args.join(' ') : '') || '').trim()
    if (!query) {
      return m.reply('📌 USO: .pin <búsqueda>\nEj: .pin anime wallpaper')
    }

    await m.react?.('⏳').catch(() => {})

    // Intentar Pinterest con reintentos y espera creciente.
    let lastError = null
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const items = await pinimg(query, 6)
        const imageUrls = (items || []).map((item) => item?.url).filter(Boolean)
        if (!imageUrls.length) throw new Error('Sin resultados en Pinterest.')
        await sendAlbum(conn, m.chat, imageUrls, {
          caption: `◈ PINTEREST: ${query}`,
          quoted: m
        })
        await m.react?.('✅').catch(() => {})
        return
      } catch (error) {
        lastError = error
        const msg = String(error?.message || '')
        // Si Pinterest bloquea con 429, no tiene sentido reintentar muchas veces.
        if (msg.includes('429')) break
        if (attempt < 1) await delay(2000)
      }
    }

    // Fallback: Bing Images si Pinterest bloquea la IP.
    try {
      const bingUrls = await buscarBing(query, 6)
      if (bingUrls.length) {
        await sendAlbum(conn, m.chat, bingUrls, {
          caption: `◈ IMÁGENES: ${query}\n(Pinterest no disponible, resultados alternativos)`,
          quoted: m
        })
        await m.react?.('✅').catch(() => {})
        return
      }
    } catch (_) {}

    await m.react?.('❌').catch(() => {})
    return m.reply(`> ⚔ Sin resultados en Pinterest.\n> ${String(lastError?.message || '').slice(0, 120)}`)
  }
}