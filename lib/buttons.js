import fs from 'fs-extra'
import path from 'path'
import config from '../config.js'
import db from './database.js'

/**
 * Botones reales de WhatsApp.
 *
 * La conexión actual (Baileys multi-dispositivo) acepta `nativeFlow` con
 * botones `quick_reply` (id), `cta_url` (url), `cta_call` (call) y `cta_copy`
 * (copy). El mensaje se arma como `interactiveMessage` y se envía con
 * `relayMessage` y el nodo `biz`; si se manda junto a `text` con
 * `sendMessage`, WhatsApp entrega solo el texto y descarta los botones.
 * Si el servidor o el cliente no los acepta, se cae a un mensaje normal con
 * las opciones escritas.
 */
export const menuButtons = ({
  prefix = '.',
  groupUrl = config.menu.groupUrl,
  channelUrl = config.menu.channelUrl
} = {}) => {
  const buttons = [{ text: '🖤 Menú completo', id: `${prefix}menucat` }]
  if (channelUrl) buttons.push({ text: '🐦‍⬛ Canal oficial', url: channelUrl })
  if (groupUrl) buttons.push({ text: '♊ Grupo oficial', url: groupUrl })
  return buttons
}

export const supportsButtons = () => Boolean(config.menu.buttons)

export const quickButton = (text, id) => ({ text, id })

// Tarjeta «WhatsApp business • Estado» que usan el menú y los avisos. Se cita
// un estado falso con miniatura para que WhatsApp muestre la tarjeta.
let thumbPromise
const cardCache = new Map()

// Nombre fijo que se muestra en la tarjeta: el nombre del spam configurado
// (config.spamName, se cambia con .setspamname). Ejemplo: SPAM CUERVO BOT.
const cardName = () => String(config.spamName || config.botName || 'CUERVO SPAM').trim() || 'CUERVO SPAM'

// Texto fijo de la tarjeta: lo pone el dueño con .setcardtext y, si existe,
// se usa en TODOS los mensajes (ignora el texto de cada respuesta).
const fixedCardText = () =>
  String(db.data?.settings?.cardText || '').replace(/\s+/g, ' ').trim().slice(0, 180)

// Miniatura propia de la tarjeta: la pone el dueño con .setmini.
export const cardThumbFile = () => path.resolve(config.dataDir, 'status-card.jpg')

export const resetCardCache = () => {
  thumbPromise = null
  cardCache.clear()
}

const makeCard = (thumb, name = cardName()) => ({
  key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Cuervo' },
  message: { locationMessage: { name, ...(thumb ? { jpegThumbnail: thumb } : {}) } },
  participant: '0@s.whatsapp.net'
})

const CARD_FALLBACK = (name = cardName()) => makeCard(null, name)

const remoteThumb = async () => {
  const res = await fetch('https://files.catbox.moe/kjg1hi.jpg')
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const thumb = Buffer.from(await res.arrayBuffer())
  if (thumb.length < 200) throw new Error('miniatura vacía')
  return thumb
}

// Miniatura local (cuervo sobre luna roja). Se comprime al tamaño de una
// miniatura de WhatsApp para que la tarjeta se vea siempre igual.
const localThumb = async (name = 'status-card.jpg') => {
  const file = path.resolve('assets', name)
  if (!(await fs.pathExists(file))) throw new Error('sin miniatura local')
  const sharp = (await import('sharp')).default
  return sharp(await fs.readFile(file))
    .resize(240, 240, { fit: 'cover' })
    .jpeg({ quality: 62 })
    .toBuffer()
}

const customThumb = async () => {
  const file = cardThumbFile()
  if (!(await fs.pathExists(file))) throw new Error('sin miniatura propia')
  const sharp = (await import('sharp')).default
  return sharp(await fs.readFile(file))
    .resize(240, 240, { fit: 'cover' })
    .jpeg({ quality: 62 })
    .toBuffer()
}

// Guarda la miniatura propia (240x240 JPEG) y limpia la caché.
export const saveCardThumb = async (buffer) => {
  const sharp = (await import('sharp')).default
  const normalized = await sharp(buffer)
    .resize(240, 240, { fit: 'cover' })
    .jpeg({ quality: 62 })
    .toBuffer()
  const file = cardThumbFile()
  await fs.ensureDir(path.dirname(file))
  await fs.writeFile(file, normalized)
  resetCardCache()
  return file
}

// Quita la miniatura propia y vuelve a la de Cuervo Géminis.
export const removeCardThumb = async () => {
  await fs.remove(cardThumbFile()).catch(() => {})
  resetCardCache()
}

const cardThumb = async () => {
  if (!thumbPromise) {
    thumbPromise = (async () => {
      try {
        return await customThumb()
      } catch {}
      try {
        return await localThumb('status-card.jpg')
      } catch {
        try {
          return await remoteThumb()
        } catch {
          try {
            return await localThumb('banner.jpg')
          } catch {
            return null
          }
        }
      }
    })()
  }
  return thumbPromise
}

// Texto de la tarjeta: limpio y corto (una línea). Sin texto usa el nombre del
// spam configurado (ej. SPAM CUERVO BOT).
export const cardTextOf = (text) =>
  String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180)

// Texto que se muestra en la tarjeta según lo que se envía. Ejemplos:
// sticker → «Sticker creado con éxito», texto → el texto de la respuesta.
export const payloadCardText = (payload) => {
  if (typeof payload === 'string') return cardTextOf(payload)
  if (!payload || typeof payload !== 'object') return ''
  const text = payload.text || payload.caption || payload.interactiveMessage?.body?.text || ''
  if (text) return cardTextOf(text)
  if (payload.sticker) return 'Sticker creado con éxito'
  if (payload.image) return 'Imagen lista'
  if (payload.video) return 'Video listo'
  if (payload.audio) return 'Audio listo'
  if (payload.document) return 'Documento listo'
  return ''
}

// Status card con texto opcional. statusCard() sin texto mantiene el nombre
// fijo del spam (menú, avisos, spam). statusCard('PING STATUS') cita un estado
// con ese texto, como el resto de bots (tarjeta en todos los comandos).
export const statusCard = async (text) => {
  const name = fixedCardText() || cardTextOf(text) || cardName()
  const cached = cardCache.get(name)
  if (cached) return cached
  const thumb = await cardThumb()
  const card = thumb ? makeCard(thumb, name) : CARD_FALLBACK(name)
  if (cardCache.size >= 80) cardCache.delete(cardCache.keys().next().value)
  cardCache.set(name, card)
  return card
}
export const urlButton = (text, url) => ({ text, url })
export const copyButton = (text, copy) => ({ text, copy })

const fallbackLine = (button, prefix) => {
  if (button.copy) return `▸ ${button.text}: \`${String(button.copy).slice(0, 80)}\``
  if (button.url) return `▸ ${button.text}: ${button.url}`
  if (button.id) return `▸ ${button.text} → *${prefix}${button.id}*`
  if (button.sections) return `▸ ${button.text}: elige una opción de la lista`
  return `▸ ${button.text}`
}

const toNativeButton = (button) => {
  if (button.copy) {
    return {
      name: 'cta_copy',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Copiar',
        copy_code: String(button.copy)
      })
    }
  }
  if (button.url) {
    return {
      name: 'cta_url',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Abrir',
        url: button.url,
        merchant_url: button.url,
        webview_interaction: false
      })
    }
  }
  if (button.call) {
    return {
      name: 'cta_call',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Llamar',
        phone_number: button.call
      })
    }
  }
  if (button.id) {
    return {
      name: 'quick_reply',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || '',
        id: button.id
      })
    }
  }
  if (button.sections) {
    return {
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || button.title || 'Seleccionar',
        title: button.title || button.text || 'Seleccionar',
        sections: button.sections
      })
    }
  }
  return null
}

/**
 * Envía un mensaje interactivo con botones reales.
 * En conexiones reales usa el envío interactivo nativo de la librería (ella
 * agrega el nodo `biz` correcto que WhatsApp exige). En conexiones de prueba
 * (sin relayMessage) usa `sendMessage` con `nativeFlow`.
 */
export const sendFlow = async (conn, chat, { text, footer = '', buttons = [], quoted, mentions = [], image } = {}) => {
  const nativeButtons = (buttons || []).map(toNativeButton).filter(Boolean)
  if (!conn) throw new Error('sin conexión')
  if (!nativeButtons.length) throw new Error('sin botones')

  if (typeof conn.relayMessage === 'function' && conn.user?.id && typeof conn.sendMessage === 'function') {
    const interactiveMessage = {
      title: text || '',
      footer: footer || '',
      buttons: nativeButtons,
      nativeFlowMessage: { messageParamsJson: '{}' },
      ...(image ? { image } : {})
    }
    if (mentions && mentions.length) {
      interactiveMessage.contextInfo = { mentionedJid: mentions }
    }
    return await conn.sendMessage(chat, { interactiveMessage }, { quoted })
  }

  return await conn.sendMessage(chat, { text, footer, nativeFlow: buttons }, { quoted })
}

/**
 * Envía un mensaje con botones reales. Si no se pueden enviar, manda el texto
 * con las opciones escritas para que el usuario sepa qué hacer.
 */
export const sendButtons = async (
  conn,
  chat,
  { text, footer = `${config.botName} · v${config.version}`, buttons = [], quoted, mentions = [] } = {}
) => {
  const prefix = config.prefix[0] || '.'
  const clean = (buttons || []).filter(Boolean).slice(0, 10)
  if (!conn) return null
  if (!clean.length || !supportsButtons()) {
    return conn.sendMessage(chat, { text, ...(mentions.length ? { mentions } : {}) }, { quoted })
  }
  try {
    const quotedCard = quoted || (await statusCard())
    return await sendFlow(conn, chat, { text, footer, buttons: clean, quoted: quotedCard, mentions })
  } catch {
    const options = clean.map((button) => fallbackLine(button, prefix)).join('\n')
    return conn.sendMessage(chat, { text: `${text}\n\n${options}` }, { quoted })
  }
}

/**
 * Envía el menú y sus botones en UN solo mensaje interactivo. Si el cliente
 * no soporta botones, manda el texto normal.
 */
export const sendCardButtons = async (
  conn,
  chat,
  { text, footer = `${config.botName} · v${config.version}`, buttons = [], mentions = [] } = {}
) => {
  const clean = (buttons || []).filter(Boolean).slice(0, 10)
  if (!conn) return null
  if (!clean.length || !supportsButtons()) return null
  const card = await statusCard()
  if (typeof conn.relayMessage === 'function' && conn.user && typeof conn.sendMessage === 'function') {
    try {
      const { generateWAMessageFromContent } = await import('yo-soy-yo-baileys')
      const nativeButtons = clean.map(toNativeButton).filter(Boolean)
      if (!nativeButtons.length) return null
      const interactiveMessage = {
        body: { text: text || '' },
        footer: { text: footer || '' },
        nativeFlowMessage: { buttons: nativeButtons, messageParamsJson: '' },
        ...(mentions && mentions.length ? { contextInfo: { mentionedJid: mentions } } : {})
      }
      const msg = generateWAMessageFromContent(
        chat,
        { viewOnceMessage: { message: { interactiveMessage } } },
        { userJid: conn.user.jid || conn.user.id, quoted: card }
      )
      await conn.relayMessage(chat, msg.message, { messageId: msg.key.id })
      return msg
    } catch {
      /* cae a sendButtons */
    }
  }
  try {
    return await sendFlow(conn, chat, { text, footer, buttons: clean, quoted: card, mentions })
  } catch {
    return null
  }
}

export const sendMenu = async (conn, chat, text, { prefix = '.', quoted, buttons = true } = {}) => {
  if (buttons && supportsButtons()) {
    try {
      return await sendFlow(conn, chat, {
        text,
        buttons: menuButtons({ prefix }),
        quoted
      })
    } catch {
      /* cae a texto normal */
    }
  }
  return conn.sendMessage(chat, { text }, { quoted })
}
