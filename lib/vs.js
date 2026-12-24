/**
 * Sistema de vs (Free Fire) al estilo de la referencia:
 * .4vs4 5:00 clk abre una lista con horarios, escuadras y suplentes.
 * Los jugadores se anotan reaccionando al mensaje o con .apuntar.
 */
import db from './database.js'
import { bareJid, displayName, mentionJid, randomInt } from './functions.js'

export const VS_MODES = {
  '4vs4': { size: 4, label: '4VS4', teams: 2 },
  '6vs6': { size: 6, label: '6VS6', teams: 2 },
  '8vs8': { size: 8, label: '8VS8', teams: 2 },
  '12vs12': { size: 12, label: '12VS12', teams: 2 },
  '16vs16': { size: 16, label: '16VS16', teams: 2 },
  '18vs18': { size: 18, label: '18VS18', teams: 2 },
  '24vs24': { size: 24, label: '24VS24', teams: 2 },
  vsfem: { size: 5, label: 'VS FEMENINO', teams: 2 },
  vsmasc: { size: 5, label: 'VS MASCULINO', teams: 2 },
  vsinterno: { size: 5, label: 'VS INTERNO', teams: 2 },
  vsmixto: { size: 5, label: 'VS MIXTO', teams: 2 },
  vsfem2: { size: 6, label: 'VS FEMENINO 2', teams: 2 },
  vsmasc2: { size: 6, label: 'VS MASCULINO 2', teams: 2 },
  vsinterno2: { size: 6, label: 'VS INTERNO 2', teams: 2 },
  vsmixto2: { size: 6, label: 'VS MIXTO 2', teams: 2 }
}

export const VS_COMMANDS = Object.keys(VS_MODES)

const ZONES = [
  ['🇲🇽 Mexico', 0],
  ['🇨🇴 Colombia', 1],
  ['🇵🇪 Perú', 1],
  ['🇨🇱 Chile', 2],
  ['🇦🇷 Argentina', 3]
]

const MAX_SUBS = 2

const store = (chat) => {
  if (!db.data.vs) db.data.vs = {}
  if (!db.data.vs[chat]) db.data.vs[chat] = { active: null }
  return db.data.vs[chat]
}

export const parseTime = (text = '') => {
  const match = String(text).match(/(\d{1,2})[:.](\d{2})/)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour > 23 || minute > 59) return null
  const rest = String(text).replace(match[0], '').trim()
  const modality = rest || 'clk'
  return { hour, minute, modality }
}

const formatHour = (hour, minute) => {
  const h = ((hour % 24) + 24) % 24
  return `${h}:${String(minute).padStart(2, '0')}`
}

const creatorName = (active) => active.byName || 'Líder'

const linesOf = (active) => {
  const mentions = []
  const add = (jid) => {
    if (jid) mentions.push(jid)
  }
  const teamA = active.players.filter((player) => player.team === 0)
  const teamB = active.players.filter((player) => player.team === 1)

  const row = (player, leader) => {
    const emoji = leader ? '👑' : '❄️'
    if (player.jid) {
      add(player.jid)
      return `${emoji} @${bareJid(player.jid)}`
    }
    return `${emoji} ${player.name}`
  }

  const lines = [
    `◆ 𝐋𝐈𝐒𝐓𝐀 𝐃𝐄 ${VS_MODES[active.command]?.label || active.label} ◆`,
    `> ꒰ა 🐦‍⬛ CUERVO GÉMINIS ໒🌑꒱`,
    '',
    '⏱️ *ʜᴏʀᴀʀɪᴏs:*',
    ...ZONES.map(([zone, diff]) => `${zone}: ${formatHour(active.hour + diff, active.minute)}`),
    `❄️ 𝐌𝐨𝐝𝐚𝐥𝐢𝐝𝐚𝐝: ${active.modality}`,
    '',
    '◆ 𝗘𝗦𝗖𝗨𝗔𝗗𝗥𝗔 1 ◆',
    '',
    ...(teamA.length ? teamA.map((player, index) => row(player, index === 0)) : ['👑 @' + active.by]),
    '',
    '◆ 𝗘𝗦𝗖𝗨𝗔𝗗𝗥𝗔 2 ◆',
    '',
    ...(teamB.length ? teamB.map((player, index) => row(player, index === 0)) : ['❄️']),
    '',
    '◆ 𝗦𝗨𝗣𝗟𝗘𝗡𝗧𝗘𝗦 ◆',
    ...(active.subs.length ? active.subs.map((player) => row(player, false)) : ['◆', '◆']),
    '',
    '',
    '❄️ 𝐑𝐄𝐀𝐂𝐂𝐈𝐎𝐍𝐀:',
    '❄️ ᴊᴜɢᴀᴅᴏʀ',
    '👑 ʟɪᴅᴇʀ ᴅᴇ ᴇsᴄᴜᴀᴅʀᴀ',
    '❌ sᴀʟɪʀ',
    '',
    `🐦‍⬛ *${active.label}* • ${active.players.length}/${active.size * active.teams} jugadores`
  ]

  return { text: lines.join('\n'), mentions }
}

export const renderVs = (active) => linesOf(active)

export const createVs = (chat, command, text, m, metadata) => {
  const def = VS_MODES[command]
  if (!def) throw new Error('Modo de vs desconocido.')
  const time = parseTime(text)
  if (!time) {
    throw new Error(
      `✨ Escribe la hora y la modalidad.\nEjemplo: *${command} 5:00 clk*`
    )
  }
  const byJid = mentionJid(m.sender, metadata) || m.sender
  const byName = displayName(m.sender, metadata) || m.senderNumber || 'Líder'
  const active = {
    command,
    label: def.label,
    size: def.size,
    teams: def.teams,
    hour: time.hour,
    minute: time.minute,
    modality: time.modality,
    by: byJid,
    byName,
    messageId: null,
    players: [{ jid: byJid, name: byName, team: 0 }],
    subs: [],
    at: Date.now()
  }
  const data = store(chat)
  data.active = active
  db.scheduleSave(1000)
  return active
}

export const joinVs = (active, m, metadata, forcedName = '') => {
  const jid = mentionJid(m.sender, metadata) || m.sender
  const name = forcedName || displayName(m.sender, metadata) || m.senderNumber || 'Jugador'
  if (String(jid).includes('@') && active.players.some((p) => p.jid && bareJid(p.jid) === bareJid(jid))) {
    return { ok: false, reason: 'ya' }
  }
  if (!jid || active.subs.some((p) => p.jid && p.jid === jid)) {
    return { ok: false, reason: 'ya' }
  }
  const capacity = active.size * active.teams
  if (active.players.length < capacity) {
    const team = active.players.filter((p) => p.team === 0).length <= active.players.filter((p) => p.team === 1).length ? 0 : 1
    active.players.push({ jid: forcedName ? '' : jid, name, team })
    return { ok: true, role: 'jugador' }
  }
  if (active.subs.length >= MAX_SUBS) return { ok: false, reason: 'lleno' }
  active.subs.push({ jid: forcedName ? '' : jid, name })
  return { ok: true, role: 'suplente' }
}

export const leaveVs = (active, m) => {
  const jid = bareJid(m.sender)
  const before = active.players.length + active.subs.length
  active.players = active.players.filter((p) => !(p.jid && bareJid(p.jid) === jid) || p.jid === active.by)
  active.subs = active.subs.filter((p) => !(p.jid && bareJid(p.jid) === jid))
  return before !== active.players.length + active.subs.length
}

export const getActive = (chat) => store(chat).active || null
export const resetVs = (chat) => {
  const data = store(chat)
  data.active = null
  db.scheduleSave(500)
}

const boards = new Map()

export const registerBoard = (messageId, chat) => {
  if (messageId) boards.set(messageId, chat)
}

export const handleVsReaction = async (conn, m) => {
  try {
    if (!m || m.fromMe) return false
    const reaction = m.message?.reactionMessage || m.raw?.message?.reactionMessage
    const emoji = String(reaction?.text || '').trim()
    const targetId = reaction?.key?.id
    if (!emoji || !targetId) return false
    const chat = boards.get(targetId) || m.chat
    const active = getActive(m.chat) || getActive(chat)
    if (!active) return false
    if (active.messageId && active.messageId !== targetId && boards.has(targetId) === false) return false
    if (!['❄️', '✅', '👑', '❌'].includes(emoji)) return false

    if (emoji === '❌') {
      leaveVs(active, m)
      const { text, mentions } = renderVs(active)
      const sent = await conn.sendMessage(m.chat, { text, mentions }).catch(() => null)
      if (sent?.key?.id) active.messageId = sent.key.id
      return true
    }

    if (emoji === '👑') {
      const jid = mentionJid(m.sender, m.metadata) || m.sender
      if (bareJid(jid) !== bareJid(active.by)) {
        await conn
          .sendMessage(m.chat, {
            text: `👑 El líder de escuadra lo pone quien abre la lista (*${active.byName}*).`,
            mentions: [jid]
          })
          .catch(() => {})
      }
      return true
    }

    const result = joinVs(active, m, m.metadata)
    if (!result.ok) {
      if (result.reason === 'lleno') {
        await conn.sendMessage(m.chat, { text: '🚫 La lista y los suplentes ya están llenos.', mentions: [m.sender] }).catch(() => {})
      }
      return true
    }
    db.scheduleSave(800)
    const { text, mentions } = renderVs(active)
    const sent = await conn.sendMessage(m.chat, { text, mentions }).catch(() => null)
    if (sent?.key?.id) {
      active.messageId = sent.key.id
      registerBoard(sent.key.id, m.chat)
    }
    return true
  } catch {
    return false
  }
}

export const resetVsState = () => boards.clear()

// ─── Perfil Free Fire ─────────────────────────────────────────
export const ffOf = (user) => {
  if (!user.ff || typeof user.ff !== 'object') user.ff = {}
  const ff = user.ff
  ff.likes = Number(ff.likes) || 0
  ff.vistas = Number(ff.vistas) || 0
  ff.partidas = Number(ff.partidas) || 0
  ff.ganadas = Number(ff.ganadas) || 0
  ff.likedBy = Array.isArray(ff.likedBy) ? ff.likedBy : []
  return ff
}

export const randomCard = () => {
  const pool = [
    ['Común', '🐟', 'Pez de Cuervo Géminis'],
    ['Común', '🍔', 'Hamburguesa Krusty'],
    ['Rara', '🌑', 'Cuervo Géminis'],
    ['Rara', '🦑', 'Calamardo'],
    ['Épica', '🦀', 'Sr. Cangrejo'],
    ['Épica', '👑', 'Corona de Cuervo Géminis'],
    ['Legendaria', '🐦‍⬛', 'Casa Piña']
  ]
  return pool[randomInt(0, pool.length)]
}
