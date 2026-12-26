import {
  downloadContentFromMessage,
  getContentType,
  jidNormalizedUser,
  normalizeMessageContent
} from 'yo-soy-yo-baileys'
import { bareJid, isGroupJid, isStatusJid, sameJid } from './functions.js'
import { payloadCardText, statusCard } from './buttons.js'

const MEDIA_TYPES = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker',
  ptvMessage: 'video'
}

const FRIENDLY_TYPES = {
  conversation: 'texto',
  extendedTextMessage: 'texto',
  imageMessage: 'imagen',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'documento',
  stickerMessage: 'sticker',
  contactMessage: 'contacto',
  contactsArrayMessage: 'contactos',
  locationMessage: 'ubicación',
  liveLocationMessage: 'ubicación en vivo',
  reactionMessage: 'reacción',
  pollCreationMessage: 'encuesta',
  protocolMessage: 'protocolo',
  buttonsResponseMessage: 'botón',
  listResponseMessage: 'lista',
  templateButtonReplyMessage: 'plantilla',
  interactiveResponseMessage: 'botón'
}

export const messageType = (message) => {
  const content = normalizeMessageContent(message)
  if (!content) return 'unknown'
  return getContentType(content) || Object.keys(content)[0] || 'unknown'
}

export const buttonIdFromContent = (content) => {
  if (!content) return ''
  if (content.buttonsResponseMessage?.selectedButtonId) {
    return String(content.buttonsResponseMessage.selectedButtonId)
  }
  if (content.listResponseMessage?.singleSelectReply?.selectedRowId) {
    return String(content.listResponseMessage.singleSelectReply.selectedRowId)
  }
  if (content.templateButtonReplyMessage?.selectedId) {
    return String(content.templateButtonReplyMessage.selectedId)
  }

  const params = content.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson
  if (params) {
    try {
      const parsed = JSON.parse(params)
      return String(parsed.id || parsed.selectedId || parsed.selected_id || parsed.selectedRowId || parsed.rowId || parsed.display_text || '')
    } catch {
      return ''
    }
  }
  return ''
}

export const extractText = (content) => {
  if (!content) return ''
  return (
    content.conversation ||
    content.extendedTextMessage?.text ||
    content.imageMessage?.caption ||
    content.videoMessage?.caption ||
    content.documentMessage?.caption ||
    content.ptvMessage?.caption ||
    content.interactiveResponseMessage?.body?.text ||
    buttonIdFromContent(content) ||
    ''
  )
}

export const mediaTypeFromMessageType = (type) => MEDIA_TYPES[type] || null

export const downloadMessageMedia = async (content, type) => {
  const mediaType = mediaTypeFromMessageType(type)
  if (!mediaType) throw new Error('El mensaje no contiene archivos multimedia')
  const payload = content?.[type]
  if (!payload) throw new Error('No se encontró el archivo en el mensaje')
  const stream = await downloadContentFromMessage(payload, mediaType)
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  return Buffer.concat(chunks)
}

/**
 * Convierte un mensaje crudo de Baileys en un objeto cómodo para los plugins.
 */
export function serialize(conn, raw) {
  if (!raw?.message) return null
  const content = normalizeMessageContent(raw.message)
  if (!content) return null

  const key = raw.key || {}
  const chat = key.remoteJid
  if (!chat || isStatusJid(chat)) return null

  const isGroup = isGroupJid(chat)
  const senderJid = isGroup
    ? key.participant || raw.participant || chat
    : key.fromMe
      ? conn.user?.id || chat
      : key.remoteJidAlt || chat

  // En grupos con LID el remitente puede venir como @lid; el número real
  // viaja en participantPn/participantAlt y es el que usamos para permisos.
  const senderPhone = isGroup
    ? key.participantPn || key.participantAlt || key.participant || chat
    : senderJid

  const mtype = getContentType(content) || Object.keys(content)[0] || 'unknown'
  const contextInfo =
    content[mtype]?.contextInfo ||
    content.extendedTextMessage?.contextInfo ||
    content.imageMessage?.contextInfo ||
    content.videoMessage?.contextInfo ||
    {}

  const quotedContent = contextInfo.quotedMessage ? normalizeMessageContent(contextInfo.quotedMessage) : null
  const quotedType = quotedContent ? getContentType(quotedContent) || Object.keys(quotedContent)[0] : null

  const m = {
    raw,
    key,
    id: key.id,
    chat,
    isGroup,
    sender: senderJid,
    senderNumber: bareJid(senderPhone),
    fromMe: Boolean(key.fromMe),
    isBot: Boolean(conn.user?.id && sameJid(senderJid, conn.user.id)),
    pushName: raw.pushName || '',
    message: content,
    mtype,
    friendlyType: FRIENDLY_TYPES[mtype] || mtype,
    body: extractText(content).trim(),
    buttonId: buttonIdFromContent(content),
    mentionedJid: contextInfo.mentionedJid || [],
    contextInfo,
    mediaType: mediaTypeFromMessageType(mtype),
    timestamp: Number(raw.messageTimestamp || Date.now() / 1000)
  }

  m.isMedia = Boolean(m.mediaType)

  m.download = async () => {
    if (quotedContent && quotedType) return downloadMessageMedia(quotedContent, quotedType)
    return downloadMessageMedia(content, mtype)
  }

  // Todas las respuestas de comandos citan la tarjeta «WhatsApp business •
  // Estado» con el texto de la respuesta (ej. PING STATUS), igual que el menú
  // y los avisos. Si se puede, se arma con relayMessage como los avisos admin.
  m.reply = async (text, options = {}) => {
    const payload = typeof text === 'string' ? { text, ...options } : { ...text, ...options }
    const body = String(payload.text || '')
    let card = null
    try {
      card = await statusCard(payloadCardText(payload))
    } catch {
      card = null
    }
    if (card) {
      const onlyText =
        body &&
        Object.keys(payload).every((key) => ['text', 'mentions', 'linkPreview'].includes(key)) &&
        typeof conn.relayMessage === 'function' &&
        conn.user
      if (onlyText) {
        try {
          const { generateWAMessageFromContent } = await import('yo-soy-yo-baileys')
          const userJid = conn.user.jid || conn.user.id
          if (userJid) {
            const mentions = Array.isArray(payload.mentions) ? payload.mentions : []
            const content = {
              extendedTextMessage: { text: body, ...(mentions.length ? { contextInfo: { mentionedJid: mentions } } : {}) }
            }
            const built = generateWAMessageFromContent(chat, content, { userJid, quoted: card })
            await conn.relayMessage(chat, built.message, { messageId: built.key.id })
            return built
          }
        } catch {
          /* si relay falla, cae a sendMessage citando la tarjeta */
        }
      }
      try {
        return await conn.sendMessage(chat, payload, { quoted: card })
      } catch {
        /* si la tarjeta falla, responde citando el mensaje original */
      }
    }
    return conn.sendMessage(chat, payload, { quoted: raw })
  }

  m.send = async (contentPayload, options = {}) => {
    let quoted = raw
    try {
      quoted = (await statusCard(payloadCardText(contentPayload))) || raw
    } catch {
      quoted = raw
    }
    return conn.sendMessage(chat, contentPayload, { quoted, ...options })
  }

  m.react = async (emoji) => {
    try {
      return await conn.sendMessage(chat, { react: { text: emoji, key: raw.key } })
    } catch {
      return null
    }
  }

  m.delete = async () => {
    try {
      return await conn.sendMessage(chat, { delete: raw.key })
    } catch {
      return null
    }
  }

  m.quoted = quotedContent
    ? {
        message: quotedContent,
        mtype: quotedType,
        friendlyType: FRIENDLY_TYPES[quotedType] || quotedType,
        mediaType: mediaTypeFromMessageType(quotedType),
        isMedia: Boolean(mediaTypeFromMessageType(quotedType)),
        sender: contextInfo.participant || contextInfo.remoteJid,
        fromMe: Boolean(contextInfo.participant && conn.user?.id && sameJid(contextInfo.participant, conn.user.id)),
        id: contextInfo.stanzaId,
        download: () => downloadMessageMedia(quotedContent, quotedType),
        text: extractText(quotedContent)
      }
    : null

  m.mentioned = m.mentionedJid.some((jid) => conn.user?.id && sameJid(jid, conn.user.id))

  return m
}

// Envuelve conn para que TODO envío del comando que cite el mensaje actual
// (quoted: m / quoted: m.raw) cite en su lugar la tarjeta de estado con el
// texto de la respuesta. Así stickers, medios y comandos SENKU/dix-bot también
// llevan la tarjeta.
export const withStatusCardConn = (conn, m) => {
  if (!conn || conn.__statusCardConn) return conn
  const overrides = new Map()
  const sameQuoted = (quoted) =>
    Boolean(quoted) &&
    (quoted === m ||
      quoted === m.raw ||
      quoted?.key?.id === m.id ||
      quoted?.id === m.id)

  return new Proxy(conn, {
    get(target, prop) {
      if (overrides.has(prop)) return overrides.get(prop)
      if (prop === '__statusCardConn') return true
      if (prop === 'sendMessage') {
        return async (jid, payload, options = {}) => {
          const opts = { ...(options || {}) }
          if (sameQuoted(opts.quoted)) {
            try {
              opts.quoted = (await statusCard(payloadCardText(payload))) || opts.quoted
            } catch {
              /* deja el quoted original */
            }
          }
          return target.sendMessage(jid, payload, opts)
        }
      }
      const value = target[prop]
      return typeof value === 'function' ? value.bind(target) : value
    },
    set(_target, prop, value) {
      overrides.set(prop, value)
      return true
    }
  })
}

export const getSenderJid = (raw, conn) => {
  if (!raw?.key) return null
  const jid = raw.key.participant || raw.key.remoteJidAlt || raw.key.remoteJid
  return jidNormalizedUser(jid)
}

export default serialize
