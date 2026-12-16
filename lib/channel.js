/**
 * Reenvío de mensajes de canales de WhatsApp a los chats configurados.
 * Las reglas viven en `db.data.settings.channels`.
 */
import { getContentType, normalizeMessageContent } from 'yo-soy-yo-baileys'
import db from './database.js'
import { downloadMessageMedia, mediaTypeFromMessageType } from './serialize.js'
import activity from './activity.js'

const seen = new Set()

const remember = (id) => {
  if (!id) return false
  if (seen.has(id)) return true
  seen.add(id)
  if (seen.size > 500) {
    const oldest = seen.values().next().value
    seen.delete(oldest)
  }
  return false
}

export const channelRules = () => {
  const settings = db.data.settings
  if (!Array.isArray(settings.channels)) settings.channels = []
  return settings.channels
}

const MEDIA = {
  imageMessage: 'image',
  videoMessage: 'video',
  audioMessage: 'audio',
  documentMessage: 'document',
  stickerMessage: 'sticker',
  ptvMessage: 'video'
}

const buildPayload = async (content, type, contextInfo) => {
  const data = content[type] || {}
  if (type === 'conversation') return { text: content.conversation || '', contextInfo }
  if (type === 'extendedTextMessage') return { text: data.text || '', contextInfo }
  if (!MEDIA[type]) return null

  const mediaType = mediaTypeFromMessageType(type)
  let buffer
  try {
    buffer = await downloadMessageMedia(content, type)
  } catch {
    buffer = null
  }
  if (!buffer || !mediaType) return null

  if (mediaType === 'sticker') return { sticker: buffer, contextInfo }
  if (mediaType === 'audio') {
    return { audio: buffer, mimetype: data.mimetype || 'audio/mp4', contextInfo }
  }
  const payload = { [mediaType]: buffer, caption: data.caption || '', contextInfo }
  if (data.mimetype) payload.mimetype = data.mimetype
  if (mediaType === 'document') payload.fileName = data.fileName || 'archivo'
  return payload
}

export const handleChannelMessage = async (conn, raw) => {
  try {
    const channel = raw?.key?.remoteJid || ''
    if (!channel.endsWith('@newsletter')) return
    const rules = channelRules().filter((rule) => rule.channel === channel && rule.enabled !== false)
    if (!rules.length) return
    if (remember(raw.key?.id)) return

    const content = normalizeMessageContent(raw.message)
    if (!content) return
    const type = getContentType(content) || Object.keys(content)[0]
    if (!type || ['reactionMessage', 'protocolMessage', 'pollUpdateMessage'].includes(type)) return

    const contextInfo = {
      forwardingScore: 1,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: channel,
        newsletterName: String(rules[0].name || 'Canal').slice(0, 60),
        serverMessageId: 0
      }
    }

    const payload = await buildPayload(content, type, contextInfo)
    if (!payload) return

    for (const rule of rules) {
      try {
        await conn.sendMessage(rule.target, payload)
      } catch (error) {
        activity.error(`canal:${rule.target}`, error)
      }
    }
  } catch (error) {
    activity.error('canal', error)
  }
}
