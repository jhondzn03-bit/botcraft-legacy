/**
 * Stickers de administración por grupo: el admin guarda un sticker y, cuando
 * lo vuelve a mandar en el grupo, el bot abre/cierra o expulsa (kick).
 */
import crypto from 'crypto'
import fs from 'fs-extra'
import path from 'path'
import config from '../config.js'
import { isGroupAdmin, isOwner } from './functions.js'

const DIR = path.resolve(config.dataDir, 'group-stickers')
export const STICKER_ACTIONS = ['abrir', 'cerrar', 'kick']

const chatDir = (chatJid) => path.join(DIR, String(chatJid).replace(/[^a-zA-Z0-9_-]/g, '_'))
const actionFile = (chatJid, action) => path.join(chatDir(chatJid), `${action}.webp`)

export const hashBuffer = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex')

export const saveActionSticker = async (chat, action, buffer) => {
  if (!STICKER_ACTIONS.includes(action)) throw new Error('Acción de sticker inválida.')
  if (!buffer || buffer.length < 50) throw new Error('El sticker está vacío.')
  const file = actionFile(chat.jid, action)
  await fs.ensureDir(path.dirname(file))
  await fs.writeFile(file, buffer)
  chat.stickers = chat.stickers || {}
  chat.stickers[action] = hashBuffer(buffer)
  return chat.stickers[action]
}

export const removeActionSticker = async (chat, action) => {
  chat.stickers = chat.stickers || {}
  delete chat.stickers[action]
  await fs.remove(actionFile(chat.jid, action)).catch(() => {})
}

export const removeAllActionStickers = async (chat) => {
  chat.stickers = {}
  await fs.remove(chatDir(chat.jid)).catch(() => {})
}

export const getActionSticker = async (chat, action) => {
  if (!STICKER_ACTIONS.includes(action)) return null
  const file = actionFile(chat.jid, action)
  if (!(await fs.pathExists(file))) return null
  return fs.readFile(file)
}

export const actionStatus = (chat) => {
  const saved = chat.stickers || {}
  return Object.fromEntries(STICKER_ACTIONS.map((action) => [action, Boolean(saved[action])]))
}

/**
 * Busca si el sticker enviado coincide con alguno guardado en el grupo.
 * Devuelve la acción ('abrir' | 'cerrar' | 'kick') o null.
 */
export const matchActionSticker = (chat, buffer) => {
  const saved = chat?.stickers || {}
  const hash = hashBuffer(buffer)
  for (const action of STICKER_ACTIONS) {
    if (saved[action] && saved[action] === hash) return action
  }
  return null
}

/**
 * Ejecuta un atajo de sticker cuando un admin manda el sticker configurado.
 * Devuelve true si el mensaje fue gestionado.
 */
export const runStickerShortcut = async ({ conn, m, chat, metadata }) => {
  if (!m.isGroup || m.fromMe || m.mtype !== 'stickerMessage') return false
  const saved = chat?.stickers
  if (!saved || !Object.keys(saved).length) return false

  const senderIsAdmin = isOwner(m.senderNumber || m.sender) || isGroupAdmin(metadata, m.sender)
  if (!senderIsAdmin) return false

  let buffer
  try {
    buffer = await m.download()
  } catch {
    return false
  }

  const action = matchActionSticker(chat, buffer)
  if (!action) return false

  const react = async (emoji) => {
    try {
      await m.react?.(emoji)
    } catch {
      /* la reacción es opcional */
    }
  }

  if (action === 'abrir') {
    await conn.groupSettingUpdate(m.chat, 'not_announcement').catch(() => {})
    await react('🔓')
    return true
  }

  if (action === 'cerrar') {
    await conn.groupSettingUpdate(m.chat, 'announcement').catch(() => {})
    await react('🔒')
    return true
  }

  if (action === 'kick') {
    const target = m.quoted?.sender
    if (!target) {
      await m.reply('🚫 Responde al mensaje de la persona con el sticker de *kick* para expulsarla.')
      return true
    }
    if (target === conn.user?.id || isOwner(target) || isGroupAdmin(metadata, target)) {
      await m.reply('🚫 No puedo expulsar a ese usuario.')
      return true
    }
    await conn.groupParticipantsUpdate(m.chat, [target], 'remove').catch(() => {})
    await react('🚫')
    return true
  }

  return false
}
