import config from './config.js'
import db from './lib/database.js'
import serialize from './lib/serialize.js'
import { getPlugin, getByCategory, getCategoriesWithCount, CATEGORIES } from './lib/plugins.js'
import {
  bareJid,
  digitsOf,
  formatDuration,
  getGroupMetadata,
  invalidateGroupMetadata,
  isGroupAdmin,
  isBotGroupAdmin as botIsAdmin,
  isMod,
  isOwner,
  isPremium,
  sleep
} from './lib/functions.js'
import { log } from './lib/print.js'

const cooldowns = new Map()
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
  const [command, ...rest] = content.split(/\s+/)
  return {
    prefix,
    usedPrefix: prefix,
    command: command.toLowerCase(),
    args: rest,
    text: rest.join(' '),
    raw: content
  }
}

const senderKey = (m) => `${m.chat}:${m.senderNumber || bareJid(m.sender)}`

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

export const checkCooldown = (key, seconds) => {
  if (!seconds) return 0
  const last = cooldowns.get(key) || 0
  const remaining = seconds * 1000 - (Date.now() - last)
  if (remaining > 0) return Math.ceil(remaining / 1000)
  cooldowns.set(key, Date.now())
  return 0
}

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
  if (!parsed) return

  const plugin = getPlugin(parsed.command)
  if (!plugin) return

  const chat = m.isGroup ? db.chat(m.chat) : null
  const user = db.user(m.sender)
  const context = buildContext({ conn, m, chat, user, metadata, parsed })

  if (chat?.disabled?.includes(plugin.name)) {
    await m.reply(`🚫 El comando *${plugin.name}* está desactivado en este chat.`)
    return
  }

  if (db.data.settings.maintenance && !context.isOwner) {
    await m.reply('🛠️ El bot está en mantenimiento. Intenta más tarde.')
    return
  }

  if (chat?.onlyAdmin && m.isGroup && !context.isAdmin && !context.isOwner) {
    await m.reply(config.messages.adminNeeded)
    return
  }

  if (user.banned && !context.isOwner) return

  const reason = checkPermissions(plugin, { m, context })
  if (reason) {
    await m.reply(reason)
    return
  }

  const wait = checkCooldown(`${m.senderNumber}:${plugin.name}`, plugin.cooldown)
  if (wait) {
    await m.reply(config.messages.cooldown(wait))
    return
  }

  try {
    await plugin.run(m, context)
    db.data.stats.commands = Number(db.data.stats.commands || 0) + 1
    user.xp = Number(user.xp || 0) + Math.floor(Math.random() * 5) + 1
    db.scheduleSave()
  } catch (error) {
    log.error(`Comando "${plugin.name}" falló: ${error.stack || error.message}`)
    await m
      .reply(`❌ *Error en el comando*\n\n${error.message || 'Error desconocido'}\n\nIntenta de nuevo en unos segundos.`)
      .catch(() => {})
  }
}

const handleMessage = async (conn, raw) => {
  const m = serialize(conn, raw)
  if (!m) return

  db.data.stats.messages = Number(db.data.stats.messages || 0) + 1

  let metadata = null
  if (m.isGroup) {
    metadata = await getGroupMetadata(conn, m.chat).catch(() => null)
  }

  const chat = m.isGroup ? db.chat(m.chat) : null
  const owner = isOwner(m.senderNumber || m.sender)

  if (chat?.muted && !owner && !(m.isGroup && isGroupAdmin(metadata, conn.user?.id))) return

  if (m.isGroup && !m.fromMe) {
    const admin = isGroupAdmin(metadata, m.sender)
    if (await enforceAntiLink({ conn, m, chat, metadata, admin, owner })) return
    if (await enforceAntiSpam({ conn, m, chat, metadata, admin, owner })) return
  }

  await handleCommand(conn, m, metadata)
}

export const handler = async (conn, upsert) => {
  if (!upsert?.messages?.length) return
  if (upsert.type && upsert.type !== 'notify' && upsert.type !== 'append') return

  for (const raw of upsert.messages) {
    try {
      if (!raw?.message) continue
      if (raw.key?.remoteJid === 'status@broadcast') continue
      if (raw.messageStubType && !raw.message) continue
      await handleMessage(conn, raw)
    } catch (error) {
      log.error(`Error procesando mensaje: ${error.stack || error.message}`)
    }
  }
}

const groupText = ({ chat, action, participant, groupName, groupSize, botName }) => {
  const isAdd = action === 'add'
  const template = isAdd ? chat.welcomeText : chat.goodbyeText
  const number = bareJid(participant)
  const mention = `@${digitsOf(number)}`
  if (typeof template === 'string' && template.trim()) {
    return template
      .replace(/@user/g, mention)
      .replace(/@group/g, groupName || 'este grupo')
      .replace(/@count/g, String(groupSize || 0))
      .replace(/@bot/g, botName)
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
      `ℹ️ Lee las reglas del grupo y disfruta tu estadía.`,
      `⚡ Escribe *#menu* para ver los comandos.`,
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
    if (!id || !['add', 'remove'].includes(action)) {
      if (id) invalidateGroupMetadata(id)
      return
    }

    invalidateGroupMetadata(id)
    const chat = db.chat(id)
    const enabled = action === 'add' ? chat.welcome : chat.goodbye
    if (!enabled) return

    let metadata = null
    try {
      metadata = await getGroupMetadata(conn, id, { force: true })
    } catch {
      metadata = null
    }

    for (const participant of participants) {
      const jid = typeof participant === 'string' ? participant : participant?.id
      if (!jid) continue
      const text = groupText({
        chat,
        action,
        participant: jid,
        groupName: metadata?.subject,
        groupSize: metadata?.participants?.length,
        botName: config.botName
      })
      await conn.sendMessage(id, { text, mentions: [jid] }).catch(() => {})
    }
  } catch (error) {
    log.error(`Error en bienvenidas/despedidas: ${error.message}`)
  }
}

export const handlerInfo = () => ({
  start: botStart,
  uptime: Date.now() - botStart
})

export { getByCategory }
