import path from 'path'
import fetch from 'node-fetch'
import fs from 'fs-extra'
import config from './config.js'
import db from './lib/database.js'
import serialize, { downloadMessageMedia } from './lib/serialize.js'
import { getPlugin, getByCategory, getCategoriesWithCount, CATEGORIES } from './lib/plugins.js'
import {
  bareJid,
  digitsOf,
  formatDuration,
  getGroupMetadata,
  invalidateGroupMetadata,
  mentionJid,
  isGroupAdmin,
  isBotGroupAdmin as botIsAdmin,
  isMod,
  isOwner,
  isPremium,
  sleep
} from './lib/functions.js'
import { log } from './lib/print.js'
import activity from './lib/activity.js'
import { handleChannelMessage } from './lib/channel.js'
import { forgetSpamGroup, scanInviteLinks, spamBotRun } from './lib/spam.js'
import { forgetGroup, isBotParticipant } from './lib/chat-tools.js'
import { runStickerShortcut } from './lib/group-stickers.js'
import { handleVirtualReaction } from './lib/numerovirtual.js'
import { handleVsReaction } from './lib/vs.js'
import { handleUploadFlow } from './lib/file-upload.js'
import { deleteIfMuted } from './lib/mute-store.js'
import { blockedLinkRule, linkGuardRule } from './lib/link-guard.js'
import { recordKickedGroup } from './lib/kicked-groups.js'
import {
  analyzeScreenshot,
  answerQuestion,
  cooldownLeft,
  isCynara,
  isIaOn,
  markAnswered,
  shouldAnswer
} from './lib/ia.js'

const spamWindows = new Map()
const botStart = Date.now()

export const parseCommand = (body, prefixes = config.prefix) => {
  const text = String(body || '').trim()
  if (!text) return null
  const list = Array.isArray(prefixes) ? prefixes : [...String(prefixes)]
  const prefix = list.find((candidate) => candidate && text.startsWith(candidate))
  if (!prefix) return null
  const content = text.slice(prefix.length).trim()
  if (!content) return null
  // El texto conserva sus saltos de línea y espacios internos (solo se separa
  // el primer token, que es el comando).
  const match = content.match(/^(\S+)(?:\s+([\s\S]*))?$/)
  const command = match[1]
  const rest = match[2] ?? ''
  return {
    prefix,
    usedPrefix: prefix,
    command: command.toLowerCase(),
    args: rest ? rest.split(/\s+/) : [],
    text: rest,
    raw: content
  }
}

/** Convierte el id de un botón ("menu anime") en comando + argumentos. */
export const parseButtonCommand = (buttonId, prefixes = config.prefix) => {
  const list = Array.isArray(prefixes) ? prefixes : [...String(prefixes)]
  const cleaned = String(buttonId || '').replace(/^[!/.#]+/, '').trim()
  if (!cleaned) return null
  const [command, ...rest] = cleaned.split(/\s+/)
  return {
    prefix: list[0] || '.',
    usedPrefix: list[0] || '.',
    command: command.toLowerCase(),
    args: rest,
    text: rest.join(' '),
    raw: cleaned
  }
}

const senderKey = (m) => `${m.chat}:${m.senderNumber || bareJid(m.sender)}`

const trackCommand = (m, parsed, status, extra = {}) =>
  activity.command({
    command: parsed?.command,
    chat: m.chat,
    isGroup: Boolean(m.isGroup),
    sender: m.senderNumber || bareJid(m.sender),
    fromMe: Boolean(m.fromMe),
    status,
    ...extra
  })

const warnUser = (chat, number) => {
  const key = String(number)
  chat.warns = chat.warns || {}
  chat.warns[key] = Number(chat.warns[key] || 0) + 1
  db.scheduleSave(2000)
  return chat.warns[key]
}

const mentionTag = (number) => `@${String(number).replace(/\D/g, '')}`

const removeMessage = async (conn, m) => {
  try {
    await conn.sendMessage(m.chat, { delete: m.key })
  } catch {
    /* el mensaje ya no existe o el bot no es administrador */
  }
}

/**
 * Bloqueo puntual: un número concreto no puede mandar enlaces en un grupo
 * concreto. Borra el mensaje y responde solo "No puedes enviar links".
 */
const enforceLinkGuard = async ({ conn, m, owner }) => {
  if (!m.isGroup || m.fromMe) return false
  const text = m.body || ''
  if (!text) return false
  // Enlaces de invitación prohibidos en este grupo: se borran siempre.
  const blocked = await blockedLinkRule(conn, m)
  if (blocked) {
    await removeMessage(conn, m)
    if (blocked.message) await conn.sendMessage(m.chat, { text: blocked.message }).catch(() => {})
    return true
  }
  if (owner || !config.security.linkPattern.test(text)) return false
  const rule = await linkGuardRule(conn, m)
  if (!rule) return false
  await removeMessage(conn, m)
  await conn.sendMessage(m.chat, { text: rule.message }).catch(() => {})
  return true
}

/**
 * Antienlace: elimina enlaces de WhatsApp y demás links según la configuración.
 * Devuelve true cuando el mensaje ya fue gestionado y no debe ejecutar comandos.
 */
const enforceAntiLink = async ({ conn, m, chat, metadata, admin, owner }) => {
  if (!chat.antilink || !m.isGroup) return false
  const text = m.body || ''
  if (!text || !config.security.linkPattern.test(text)) return false
  if (owner || admin) return false

  const number = m.senderNumber
  const warns = warnUser(chat, number)
  const action = chat.antilinkAction || 'delete'

  await removeMessage(conn, m)

  if (action === 'kick' || warns >= config.security.maxWarn) {
    if (await botIsAdmin(metadata, conn.user?.id)) {
      await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove').catch(() => {})
      delete chat.warns[number]
      await conn
        .sendMessage(m.chat, {
          text: `🚫 *Antienlace*\n\n${mentionTag(number)} fue expulsado por enviar enlaces (${warns}/${config.security.maxWarn} advertencias).`,
          mentions: [m.sender]
        })
        .catch(() => {})
    } else {
      await conn
        .sendMessage(m.chat, {
          text: `⚠️ *Antienlace*\n\n${mentionTag(number)} alcanzó ${warns}/${config.security.maxWarn} advertencias, pero necesito ser administrador para expulsarlo.`,
          mentions: [m.sender]
        })
        .catch(() => {})
    }
    return true
  }

  await conn
    .sendMessage(m.chat, {
      text: `⚠️ *Antienlace activo*\n\n${mentionTag(number)}, los enlaces no están permitidos en este grupo.\nAdvertencia: *${warns}/${config.security.maxWarn}*`,
      mentions: [m.sender]
    })
    .catch(() => {})
  return true
}

/**
 * Antispam: controla la ráfaga de mensajes por usuario en el grupo.
 */
const enforceAntiSpam = async ({ conn, m, chat, metadata, admin, owner }) => {
  if (!chat.antispam || !m.isGroup) return false
  if (owner || admin) return false

  const key = senderKey(m)
  const now = Date.now()
  const windowMs = config.security.antispamWindowMs
  const previous = (spamWindows.get(key) || []).filter((time) => now - time < windowMs)
  previous.push(now)
  spamWindows.set(key, previous)

  if (previous.length <= config.security.antispamMaxMessages) return false

  spamWindows.set(key, [])
  const warns = warnUser(chat, m.senderNumber)
  await removeMessage(conn, m)

  if (warns >= config.security.maxWarn && (await botIsAdmin(metadata, conn.user?.id))) {
    await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove').catch(() => {})
    delete chat.warns[m.senderNumber]
    await conn
      .sendMessage(m.chat, {
        text: `🚫 *Antispam*\n\n${mentionTag(m.senderNumber)} fue expulsado por flood (${warns}/${config.security.maxWarn}).`,
        mentions: [m.sender]
      })
      .catch(() => {})
    return true
  }

  await conn
    .sendMessage(m.chat, {
      text: `⚠️ *Antispam activo*\n\n${mentionTag(m.senderNumber)}, no envíes tantos mensajes seguidos.\nAdvertencia: *${warns}/${config.security.maxWarn}*`,
      mentions: [m.sender]
    })
    .catch(() => {})
  return true
}

/**
 * Anti-contenido: borra imágenes, videos, audios, stickers, documentos,
 * contactos, menciones, malas palabras, prefijos ajenos y spam de símbolos.
 */
const enforceAntiContent = async ({ conn, m, chat, metadata, admin, owner }) => {
  if (!chat || !m.isGroup || m.fromMe) return false
  if (owner || admin) return false

  const type = String(m.mtype || '')
  const body = String(m.body || '').trim()
  const lower = body.toLowerCase()
  let hit = false

  if (chat.antiimg && type === 'imageMessage') hit = true
  else if (chat.antivideo && (type === 'videoMessage' || type === 'ptvMessage')) hit = true
  else if (chat.antiaudio && type === 'audioMessage') hit = true
  else if (chat.antisticker && type === 'stickerMessage') hit = true
  else if (chat.antidocument && type === 'documentMessage') hit = true
  else if (chat.anticontact && (type === 'contactMessage' || type === 'contactsArrayMessage')) hit = true
  else if (chat.antimention && Array.isArray(m.mentionedJid) && m.mentionedJid.length > 0) hit = true
  else if (chat.antipalabra && body) {
    const words = Array.isArray(chat.antipalabras) && chat.antipalabras.length
      ? chat.antipalabras
      : ['puta', 'puto', 'mierda', 'pendejo', 'pendeja', 'cabron', 'cabrón', 'zorra', 'maricon', 'maricón', 'verga', 'chinga']
    hit = words.some((word) => word && new RegExp(`(^|[\\s.,!¡?¿])${String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[\\s.,!¡?¿])`, 'i').test(lower))
  } else if (chat.antiprefijo && body && /^[./!#$%&,+*~-]/.test(body)) {
    let ownCommand = false
    try {
      ownCommand = Boolean(parseCommand?.(body, db.prefix))
    } catch {
      ownCommand = false
    }
    if (!ownCommand) hit = true
  } else if (chat.anticaracter && body) {
    hit = /(.)\1{7,}/u.test(body) || /[^\p{L}\p{N}\s]{8,}/u.test(body)
  }

  if (!hit) return false
  await removeMessage(conn, m)
  return true
}

/** Los comandos no tienen espera: siempre devuelve 0. */
export const checkCooldown = () => 0

/**
 * Comprueba los permisos del plugin para el usuario y el chat.
 * Devuelve un string con el motivo del rechazo o null cuando se permite.
 */
export const checkPermissions = (plugin, { m, context }) => {
  if (plugin.group && !m.isGroup) return config.messages.onlyGroup
  if (plugin.private && m.isGroup) return config.messages.onlyPrivate
  if (plugin.owner && !context.isOwner) return config.messages.onlyOwner
  if (plugin.mod && !context.isMod) return config.messages.onlyMod
  if (plugin.premium && !context.isPremium) return config.messages.onlyPremium
  if (plugin.admin && m.isGroup && !context.isAdmin && !context.isOwner) return config.messages.onlyAdmin
  if (plugin.admin && !m.isGroup) return config.messages.onlyGroup
  if (plugin.botAdmin && m.isGroup && !context.isBotAdmin) return config.messages.botNotAdmin
  return null
}

const buildContext = ({ conn, m, chat, user, metadata, parsed }) => {
  const owner = isOwner(m.senderNumber || m.sender)
  const mod = isMod(m.senderNumber || m.sender)
  const premium = isPremium(m.senderNumber || m.sender)
  const admin = m.isGroup ? isGroupAdmin(metadata, m.sender) : false
  const isBotAdmin = m.isGroup ? botIsAdmin(metadata, conn.user?.id) : false

  return {
    conn,
    m,
    config,
    db,
    chat,
    user,
    metadata,
    owner,
    isOwner: owner,
    isMod: mod,
    isPremium: premium,
    isAdmin: admin,
    isBotAdmin,
    isGroup: m.isGroup,
    command: parsed.command,
    args: parsed.args,
    text: parsed.text,
    prefix: parsed.prefix,
    usedPrefix: parsed.prefix,
    categories: getCategoriesWithCount(),
    categoryNames: CATEGORIES,
    sleep,
    formatDuration
  }
}

const handleCommand = async (conn, m, metadata) => {
  const prefixes = db.prefix
  let parsed = parseCommand(m.body, prefixes)

  // Permite invocar comandos mencionando al bot: "@bot menu"
  if (!parsed && m.mentioned && m.body) {
    const cleaned = m.body.replace(/@\d+/g, '').trim()
    if (cleaned) parsed = parseCommand(`${prefixes[0]}${cleaned}`, prefixes)
  }
  // Botones reales de WhatsApp: el id del botón se trata como comando.
  // Ejemplo: id "menu anime" → comando menu con argumento anime.
  if (!parsed && m.buttonId) {
    parsed = parseButtonCommand(m.buttonId, prefixes)
  }

  if (!parsed) return false

  const plugin = getPlugin(parsed.command)
  if (!plugin) {
    const custom = db.data.customCommands?.[parsed.command]
    if (custom?.text) {
      const owner = isOwner(m.senderNumber || m.sender)
      const admin = m.isGroup ? isGroupAdmin(metadata, m.sender) : false
      if (custom.locked && !owner && !admin) {
        await m.reply('🔒 Este comando está bloqueado. Solo admins u owner pueden usarlo.')
        return true
      }
      await m.reply(custom.text)
      db.data.stats.commands = Number(db.data.stats.commands || 0) + 1
      db.scheduleSave()
      trackCommand(m, parsed, 'ok', { ms: 0 })
      return true
    }
    trackCommand(m, parsed, 'desconocido')
    return true
  }

  const chat = m.isGroup ? db.chat(m.chat) : null
  const user = db.user(m.sender)
  const context = buildContext({ conn, m, chat, user, metadata, parsed })

  if (chat?.disabled?.includes(plugin.name)) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'comando desactivado en el chat' })
    await m.reply(`🚫 El comando *${plugin.name}* está desactivado en este chat.`)
    return true
  }

  if (db.data.settings.mode === 'self' && !context.isOwner) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'modo self' })
    await m.reply('🔒 El bot está en modo *self*. Solo el propietario puede usar comandos.')
    return true
  }

  if (db.data.settings.maintenance && !context.isOwner) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'mantenimiento' })
    await m.reply('🛠️ El bot está en mantenimiento. Intenta más tarde.')
    return true
  }

  if (plugin.nsfw && !context.isOwner && chat?.nsfw !== true) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'contenido +18 desactivado' })
    await m.reply('🔞 Este comando es *+18*. Un administrador debe activarlo con *.on nsfw*.')
    return true
  }

  if (chat?.onlyAdmin && m.isGroup && !context.isAdmin && !context.isOwner) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'solo administradores' })
    await m.reply(config.messages.adminNeeded)
    return true
  }

  if (user.banned && !context.isOwner) {
    trackCommand(m, parsed, 'bloqueado', { reason: 'usuario baneado' })
    return true
  }

  const reason = checkPermissions(plugin, { m, context })
  if (reason) {
    trackCommand(m, parsed, 'bloqueado', { reason })
    await m.reply(reason)
    return true
  }

  const wait = checkCooldown(`${m.senderNumber}:${plugin.name}`, plugin.cooldown)
  if (wait) {
    trackCommand(m, parsed, 'cooldown', { seconds: wait })
    await m.reply(config.messages.cooldown(wait))
    return true
  }

  const startedAt = Date.now()
  try {
    await plugin.run(m, context)
    db.data.stats.commands = Number(db.data.stats.commands || 0) + 1
    user.xp = Number(user.xp || 0) + Math.floor(Math.random() * 5) + 1
    db.scheduleSave()
    trackCommand(m, parsed, 'ok', { ms: Date.now() - startedAt })
  } catch (error) {
    log.error(`Comando "${plugin.name}" falló: ${error.stack || error.message}`)
    activity.error(`comando ${plugin.name}`, error)
    trackCommand(m, parsed, 'error', {
      ms: Date.now() - startedAt,
      error: error.message || String(error)
    })
    await m
      .reply(`❌ *Error en el comando*\n\n${error.message || 'Error desconocido'}\n\nIntenta de nuevo en unos segundos.`)
      .catch(() => {})
  }
  return true
}

/**
 * BOTCRAFT IA: responde dudas en los chats donde se activó con #botcraftia on.
 * Solo actúa si el mensaje no era un comando.
 */
const handleTutor = async (conn, m) => {
  // Los subbots no tienen la respuesta especial a Cynara; solo el bot principal.
  const isSub = Boolean(conn?.__subbot)
  const isImage = m.mediaType === 'image' && !m.fromMe && (isIaOn(m) || (!isSub && isCynara(m)))
  if (!isImage && !shouldAnswer(m, { allowCynara: !isSub })) return
  if (cooldownLeft(m.chat)) return

  try {
    await conn.sendPresenceUpdate('composing', m.chat).catch(() => {})
    const answer = isImage
      ? await analyzeScreenshot({
          buffer: await downloadMessageMedia(m.message, m.mtype),
          caption: m.body,
          jid: m.sender
        })
      : await answerQuestion({ chat: m.chat, question: m.body, jid: m.sender })
    markAnswered(m.chat)
    for (const part of answer.parts) {
      await m.reply(part)
    }
    activity.record('ia', {
      chat: m.chat,
      isGroup: Boolean(m.isGroup),
      sender: m.senderNumber || bareJid(m.sender),
      source: answer.source,
      kind: isImage ? 'imagen' : 'texto',
      chars: answer.parts.join('').length
    })
  } catch (error) {
    log.error(`BOTCRAFT IA falló: ${error.message}`)
    activity.error('ia', error)
    await m.reply('❌ No pude leer la imagen. Mándame el error escrito y te ayudo.').catch(() => {})
  }
}

const handleMessage = async (conn, raw) => {
  const m = serialize(conn, raw)
  if (!m) return

  // Silencio a usuario: si está muteado, borrar su mensaje y no procesar.
  if (await deleteIfMuted(m, conn)) return

  // Reacciones: los tableros de .numerovirtual eligen número con un emoji.
  if (m.mtype === 'reactionMessage') {
    const virtualHandled = await handleVirtualReaction(conn, m).catch(() => false)
    if (!virtualHandled) await handleVsReaction(conn, m).catch(() => false)
    return
  }

  activity.message({
    chat: m.chat,
    isGroup: Boolean(m.isGroup),
    sender: m.senderNumber || bareJid(m.sender),
    fromMe: Boolean(m.fromMe),
    kind: m.buttonId ? 'botón' : m.body ? 'texto' : m.type,
    body: m.body,
    bot: Boolean(m.buttonId)
  })

  db.data.stats.messages = Number(db.data.stats.messages || 0) + 1

  // Enlaces de grupos spam en cualquier mensaje: se une solo, sin avisar.
  if (m.body && /chat\.whatsapp\.com\//i.test(m.body)) {
    scanInviteLinks(conn, m).catch(() => {})
  }

  let metadata = null
  if (m.isGroup) {
    metadata = await getGroupMetadata(conn, m.chat).catch(() => null)
  }

  const chat = m.isGroup ? db.chat(m.chat) : null
  const user = db.user(m.sender)
  if (m.pushName && !user.name) { user.name = m.pushName; db.scheduleSave() }
  const owner = isOwner(m.senderNumber || m.sender)

  // Chats y usuarios bloqueados por el owner: el bot los ignora.
  const bannedChats = Array.isArray(db.data.settings.bannedChats) ? db.data.settings.bannedChats : []
  if (
    !owner &&
    (bannedChats.includes(m.chat) ||
      bannedChats.includes(String(m.senderNumber || '')) ||
      bannedChats.includes(bareJid(m.chat)))
  ) {
    return
  }

  if (chat?.muted && !owner && !(m.isGroup && isGroupAdmin(metadata, conn.user?.id))) return

  // Anti-+252: borra los mensajes de números de ese prefijo en grupos.
  if (
    m.isGroup &&
    !m.fromMe &&
    chat?.antiarabes &&
    String(m.senderNumber || '').startsWith('252') &&
    !owner &&
    !isGroupAdmin(metadata, m.sender)
  ) {
    await removeMessage(conn, m)
    return
  }

  // Atajos con stickers de administración (.abrir / .cerrar / .s kick).
  if (m.isGroup && m.mtype === 'stickerMessage' && chat?.stickers) {
    const handledSticker = await runStickerShortcut({ conn, m, chat, metadata })
    if (handledSticker) return
  }

  if (m.isGroup && !m.fromMe) {
    const admin = isGroupAdmin(metadata, m.sender)
    if (!owner && !admin && Array.isArray(chat?.mutedUsers)) {
      const candidates = [m.sender, bareJid(m.sender), m.senderNumber].filter(Boolean)
      const muted = chat.mutedUsers.some((stored) =>
        candidates.some((candidate) => String(stored) === String(candidate) || bareJid(stored) === bareJid(candidate))
      )
      if (muted) {
        await removeMessage(conn, m)
        return
      }
    }
    if (await enforceLinkGuard({ conn, m, owner })) return
    if (await enforceAntiLink({ conn, m, chat, metadata, admin, owner })) return
    if (await enforceAntiSpam({ conn, m, chat, metadata, admin, owner })) return
    if (await enforceAntiContent({ conn, m, chat, metadata, admin, owner })) return
  }

  // Modo "pega el código": tras .crearcmd se guarda y sube el plugin solo.
  if (m.senderNumber && !parseCommand(m.body, db.prefix)) {
    if (await handleUploadFlow(conn, m)) return
  }

  const handled = await handleCommand(conn, m, metadata)
  if (!handled) await handleTutor(conn, m)
}

/**
 * Autoread: marca como leído cada mensaje entrante para que el número no
 * acumule mensajes sin leer. Solo corre si el dueño activó .autoread on.
 */
export const markAutoRead = async (conn, raw) => {
  if (db.data?.settings?.autoread !== true) return false
  const key = raw?.key
  if (!key || key.fromMe) return false
  const jid = String(key.remoteJid || '')
  if (!jid || jid === 'status@broadcast' || jid.endsWith('@newsletter')) return false
  if (typeof conn?.readMessages !== 'function') return false
  try {
    await conn.readMessages([key])
    return true
  } catch {
    return false
  }
}

export const handler = async (conn, upsert) => {
  if (!upsert?.messages?.length) return
  if (upsert.type && upsert.type !== 'notify' && upsert.type !== 'append') return

  for (const raw of upsert.messages) {
    try {
      if (!raw?.message) continue
      if (String(raw.key?.remoteJid || '').endsWith('@newsletter')) {
        await handleChannelMessage(conn, raw)
        continue
      }
      if (raw.key?.remoteJid === 'status@broadcast') continue
      await markAutoRead(conn, raw)
      if (raw.messageStubType && !raw.message) continue
      await handleMessage(conn, raw)
    } catch (error) {
      log.error(`Error procesando mensaje: ${error.stack || error.message}`)
      activity.error('mensaje', error)
    }
  }
}

export const groupText = ({ chat, action, participant, groupName, groupSize, botName }) => {
  const isAdd = action === 'add'
  const template = isAdd ? chat.welcomeText : chat.goodbyeText
  const number = bareJid(participant)
  const mention = `@${digitsOf(number)}`
  if (typeof template === 'string' && template.trim()) {
    return template
      .replace(/[@#]user/g, mention)
      .replace(/[@#]group/g, groupName || 'este grupo')
      .replace(/[@#]count/g, String(groupSize || 0))
      .replace(/[@#]bot/g, botName)
  }
  if (isAdd) {
    return [
      `╭${'═'.repeat(22)}╮`,
      `┃  ${config.headerEmoji}  *${botName}*`,
      `╰${'═'.repeat(22)}╯`,
      ``,
      `👋 ¡Bienvenido/a ${mention}!`,
      ``,
      `🏷️ Grupo    : *${groupName || 'Grupo'}*`,
      `👥 Miembros : *${groupSize || 1}*`,
      `📅 Fecha    : ${new Date().toLocaleDateString('es-ES')}`,
      ``,
      `🐦‍⬛ Academia : *${config.prefix[0]}clase 1* · curso para crear tu bot en Cuervo Géminis`,
      `🧰 Comandos : *${config.prefix[0]}menucat*`,
      ``,
      `ℹ️ Lee las reglas del grupo y pasa por el taller.`,
      ``,
      `— ${botName}`
    ].join('\n')
  }
  return [
    `╭${'═'.repeat(22)}╮`,
    `┃  ${config.headerEmoji}  *${botName}*`,
    `╰${'═'.repeat(22)}╯`,
    ``,
    `👋 ${mention} ha salido del grupo.`,
    `👥 Miembros restantes: *${groupSize || 0}*`,
    ``,
    `— ${botName}`
  ].join('\n')
}

/**
 * Bienvenidas, despedidas y cambios de administración.
 */
export const handleGroupParticipants = async (conn, update) => {
  try {
    const { id, participants = [], action } = update || {}
    if (!id || !['add', 'remove', 'promote', 'demote'].includes(action)) {
      if (id) invalidateGroupMetadata(id)
      return
    }

    const list = Array.isArray(participants) ? participants : [participants]
    const botRemoved = action === 'remove' && list.some((participant) => isBotParticipant(conn, participant))
    let kickedSubject = update?.subject || null
    if (botRemoved) {
      const cached = await getGroupMetadata(conn, id).catch(() => null)
      kickedSubject = cached?.subject || kickedSubject
    }

    invalidateGroupMetadata(id)

    // Si sacaron al bot del grupo: archiva el chat y lo quita de las listas.
    if (action === 'remove' && botRemoved) {
      const botNumber = conn?.__subbot || conn?.user?.id || ''
      await recordKickedGroup({
        jid: id,
        subject: kickedSubject,
        bot: botNumber
      }).catch((error) => log.warn(`No se pudo guardar el grupo expulsado ${id}: ${error.message}`))
      await forgetGroup(conn, id, db).catch((error) =>
        log.warn(`No se pudo limpiar el grupo ${id}: ${error.message}`)
      )
      spamBotRun(conn, () => {
        try {
          forgetSpamGroup(id)
        } catch {
          /* el bot no usa la lista de spam */
        }
      })
      activity.record('group.removed', { jid: id, subject: kickedSubject || undefined })
      log.info(`Bot sacado del grupo ${id}: chat archivado y quitado de las listas.`)
      return
    }

    // Aviso cuando alguien es ascendido o degradado de administrador.
    if (action === 'promote' || action === 'demote') {
      log.info(`Admin evento: ${action} en ${id} autor=${update?.author || update?.actor || 'n/a'} parts=${(participants || []).length}`)
      invalidateGroupMetadata(id)
      let metadata = null
      try {
        metadata = await getGroupMetadata(conn, id, { force: true })
      } catch {
        metadata = null
      }
      const giverRaw = update?.author || update?.actor || update?.performedBy || ''
      // Tarjeta de contacto (estilo menú) para citar el aviso.
      let fkontak = null
      try {
        const res = await fetch('https://files.catbox.moe/kjg1hi.jpg')
        const thumb = Buffer.from(await res.arrayBuffer())
        fkontak = {
          key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Cuervo' },
          message: { locationMessage: { name: 'Cuervo Géminis', jpegThumbnail: thumb } },
          participant: '0@s.whatsapp.net'
        }
        log.info('Admin fkontak: OK con thumbnail')
      } catch (err) {
        log.warn(`Admin fkontak: fetch falló (${err?.message || err}), usando sin thumbnail`)
        fkontak = {
          key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Cuervo' },
          message: { locationMessage: { name: 'Cuervo Géminis' } },
          participant: '0@s.whatsapp.net'
        }
      }
      const quote = fkontak || undefined
      for (const participant of participants) {
        const jid = typeof participant === 'string' ? participant : participant?.id || participant?.lid || participant?.phoneNumber
        if (!jid) continue
        const promoted = mentionJid(jid, metadata)
        const giver = giverRaw ? mentionJid(giverRaw, metadata) : ''
        const promotedToken = `@${String(promoted).split('@')[0]}`
        const giverToken = giver ? `@${String(giver).split('@')[0]}` : ''
        const mentions = giver && giver !== promoted ? [giver, promoted] : [promoted]
        let text
        if (action === 'promote') {
          text = giver && giver !== promoted
            ? `˚👻 *Nuevo administrador*\n𐔌 ${promotedToken}\n> 💐﹕ *Acendido por:*\n─ ${giverToken}`
            : `˚👻 *Nuevo administrador*\n𐔌 ${promotedToken}\n> 💐﹕ *Acendido por:*\n─ ${promotedToken}`
        } else {
          text = giver && giver !== promoted
            ? `˚🥱 *Remove administrador*\n𐔌 ${promotedToken}\n> 💐﹕ *Degradado por:*\n─ ${giverToken}`
            : `˚🥱 *Remove administrador*\n𐔌 ${promotedToken}\n> 💐﹕ *Degradado por:*\n─ ${promotedToken}`
        }
        try {
          // Igual que el menú: mensaje generado y enviado con relayMessage
          // citando la tarjeta de estado; así WhatsApp muestra la tarjeta.
          let sent = false
          if (quote && typeof conn.relayMessage === 'function' && conn.user) {
            try {
              const { generateWAMessageFromContent } = await import('yo-soy-yo-baileys')
              const userJid = conn.user.jid || conn.user.id
              if (userJid) {
                const built = generateWAMessageFromContent(
                  id,
                  { extendedTextMessage: { text, contextInfo: { mentionedJid: mentions } } },
                  { userJid, quoted: quote }
                )
                await conn.relayMessage(id, built.message, { messageId: built.key.id })
                sent = true
              }
            } catch (relayError) {
              log.warn(`Aviso admin (tarjeta) falló: ${relayError?.message || relayError}`)
            }
          }
          if (!sent) await conn.sendMessage(id, { text, mentions, quoted: quote })
        } catch (sendError) {
          log.warn(`Aviso admin (citado) falló: ${sendError?.message || sendError}`)
          await conn.sendMessage(id, { text, mentions }).catch((e) => log.warn(`Aviso admin (simple) falló: ${e?.message || e}`))
        }
      }
      return
    }

    const chat = db.chat(id)
    const enabled = action === 'add' ? chat.welcome === true : chat.goodbye === true
    if (!enabled) return

    let metadata = null
    try {
      metadata = await getGroupMetadata(conn, id, { force: true })
    } catch {
      metadata = null
    }

    for (const participant of participants) {
      const jid = typeof participant === 'string' ? participant : participant?.id || participant?.lid || participant?.phoneNumber
      if (!jid) continue
      // Con LID, menciona el teléfono real si está en los participantes del grupo.
      const mention = mentionJid(jid, metadata) || jid
      const text = groupText({
        chat,
        action,
        participant: mention,
        groupName: metadata?.subject,
        groupSize: metadata?.participants?.length,
        botName: config.botName
      })
      await conn
        .sendMessage(id, { text, mentions: [mention] })
        .catch((error) => activity.error(`bienvenida:${action}`, error))

      // Audio opcional de bienvenida/despedida guardado con .setaudwel / .setaudbye.
      const audioField = action === 'add' ? 'welcomeAudio' : 'goodbyeAudio'
      const mimeField = action === 'add' ? 'welcomeAudioMime' : 'goodbyeAudioMime'
      const audioPath = chat[audioField] ? path.resolve(chat[audioField]) : ''
      if (audioPath && (await fs.pathExists(audioPath))) {
        try {
          await conn.sendMessage(id, {
            audio: await fs.readFile(audioPath),
            mimetype: chat[mimeField] || 'audio/mpeg',
            ptt: false
          })
        } catch (error) {
          activity.error(`audio-bienvenida:${action}`, error)
        }
      }
    }
  } catch (error) {
    log.error(`Error en bienvenidas/despedidas: ${error.message}`)
    activity.error('bienvenidas', error)
  }
}

/**
 * Avisos de cambios del grupo cuando ".on detect" está activo.
 */
export const handleGroupUpdate = async (conn, update) => {
  try {
    const id = update?.id
    if (!id || !id.endsWith('@g.us')) return
    const chat = db.chat(id)
    if (chat.detect !== true) return
    const lines = []
    if (update.subject) lines.push(`🏷️ *Nombre del grupo* cambiado a *${update.subject}*`)
    if (update.desc !== undefined && update.desc !== null) {
      lines.push('📝 *Descripción del grupo actualizada*')
    }
    if (!lines.length) return
    await conn.sendMessage(id, { text: lines.join('\n') }).catch(() => {})
  } catch {
    /* los avisos son opcionales */
  }
}

export const handlerInfo = () => ({
  start: botStart,
  uptime: Date.now() - botStart
})

export { getByCategory }
