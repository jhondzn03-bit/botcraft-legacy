/**
 * SPAM SPARKY (portado de jhondzn03-bit/BOT-SPAM-MAXIKLEAN)
 *
 * Gestión de anuncios y campañas para grupos de WhatsApp con consentimiento:
 * destinos autorizados, campañas de texto/imagen/video/audio/documento/sticker,
 * programación, repetición, auditoría, comandos propios y denuncias internas.
 *
 * Los datos del bot principal viven en data/spam/ y los de cada subbot en
 * data/spam/subbots/<número>/, separados entre sí.
 */
import fs from 'fs-extra'
import path from 'path'
import { AsyncLocalStorage } from 'async_hooks'
import config from '../config.js'
import { sleep, digitsOf } from './functions.js'
import { downloadMessageMedia } from './serialize.js'
import { readPairingCode } from './pairing-code.js'
import { codeBox, codeMissing } from './code-box.js'
import { listSubSockets } from './sub-registry.js'
import { sendButtons, sendCardButtons, statusCard } from './buttons.js'
import { isOwnInvite, minJoinMembers, tooSmallToJoin } from './group-join.js'
import { listKickedGroups } from './kicked-groups.js'

// Cada comando o envío corre dentro del contexto de su bot ('' = principal).
const botContext = new AsyncLocalStorage()
const baseDir = () => {
  const key = botContext.getStore()
  return key
    ? path.join(config.dataDir, 'spam', 'subbots', String(key))
    : path.join(config.dataDir, 'spam')
}
const storeFile = () => path.join(baseDir(), 'store.json')
const customFile = () => path.join(baseDir(), 'comandos.json')
const reportsFile = () => path.join(baseDir(), 'reportes.json')
const mediaDir = () => path.join(baseDir(), 'media')
const evidenceDir = () => path.join(baseDir(), 'evidencias')

const DEFAULT_SETTINGS = {
  sendDelayMs: 1500,
  maxSendsPerGroupDay: 0,
  maxGroupsPerCampaign: 0,
  groupCooldownMs: 120000,
  requireAuthorization: true,
  autoJoin: true,
  // Unirse sola a los grupos spam que hay dentro de una comunidad donde está el bot.
  autoJoinCommunity: true,
  // Fábrica de grupos spam: crea sus propios grupos y trata de llenarlos.
  // Apagada por defecto: crear grupos y agregar gente seguido hace que
  // WhatsApp suspenda el número. Se activa a mano con `.spamgrupos on`.
  groupFactory: {
    enabled: false,
    prefix: 'SPAM VV2',
    targetMembers: 50,
    maxGroups: 1,
    addBatch: 3,
    addDelayMs: 15000,
    maxAddsPerRun: 6
  }
}

// Grupos de teams (RECLU/RECLUTAMIENTO), de comunidad ("Comunidad ..."), de
// SCRIMS y de tiendas (STORE, VENTAS...): nunca se unen. Los subbots además
// salen solos de los grupos SCRIMS en los que estén.
const BLOCKED_JOIN_WORDS = [
  'reclu',
  'reclutamiento',
  'comu',
  'comunidad',
  'scrim',
  'store',
  'venta',
  'ventas',
  'vende',
  'tienda',
  'shop',
  'prueba',
  'pruebas'
]

// Palabras que debe tener el nombre del grupo para unirse solo.
const DEFAULT_JOIN_WORDS = [
  'spam',
  'vv2',
  'v2',
  'vs',
  'compes',
  'cxmpes',
  'vivido',
  'vividos',
  'flame',
  'botcraft',
  'mixta',
  'mixte',
  'mix',
  'full'
]

const ensureDirs = () => {
  fs.mkdirsSync(baseDir())
  fs.mkdirsSync(mediaDir())
  fs.mkdirsSync(evidenceDir())
}

/* ─────────────────────────── utilidades ─────────────────────────── */

const shortId = (prefix = '') => {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  let out = ''
  for (let i = 0; i < 6; i += 1) out += chars[Math.floor(Math.random() * chars.length)]
  return `${prefix}${out}`
}

const formatDate = (ts = Date.now()) =>
  new Date(ts).toLocaleString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })

const timeAgo = (ts = 0) => {
  const minutes = Math.floor((Date.now() - ts) / 60000)
  if (minutes < 1) return 'ahora'
  if (minutes < 60) return `hace ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `hace ${hours} h`
  return `hace ${Math.floor(hours / 24)} d`
}

const humanMs = (ms = 0) => {
  if (ms < 60000) return `${Math.ceil(ms / 1000)} s`
  if (ms < 3600000) return `${Math.ceil(ms / 60000)} min`
  return `${Math.ceil(ms / 3600000)} h`
}

const normalizeJid = (input = '') => {
  const value = String(input).trim().replace(/^@/, '')
  if (value.endsWith('@g.us') || value.endsWith('@s.whatsapp.net')) return value
  const digits = digitsOf(value)
  return digits.length >= 10 ? `${digits}@s.whatsapp.net` : value
}

const inviteCode = (input = '') => {
  const match = String(input).match(/(?:chat\.whatsapp\.com\/|invite=)([a-zA-Z0-9_-]+)/)
  if (match) return match[1]
  const trimmed = String(input).trim()
  return /^[a-zA-Z0-9_-]{10,}$/.test(trimmed) ? trimmed : null
}

const parseMinutes = (input = '') => {
  const match = String(input).trim().match(/^(\d+)\s*(?:m|min|minutos?)?$/i)
  return match ? Number(match[1]) : null
}

const parseSchedule = (input = '') => {
  const value = String(input).trim()
  const relative = value.match(/^\+(\d+)\s*(m|h|d)$/i)
  if (relative) {
    const amount = Number(relative[1])
    const factor = { m: 60000, h: 3600000, d: 86400000 }[relative[2].toLowerCase()]
    return Date.now() + amount * factor
  }
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):(\d{2})$/)
  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]), Number(iso[4]), Number(iso[5]))
    return Number.isNaN(date.getTime()) ? null : date.getTime()
  }
  const latam = value.match(/^(\d{2})\/(\d{2})\/(\d{4})\s+(\d{1,2}):(\d{2})$/)
  if (latam) {
    const date = new Date(Number(latam[3]), Number(latam[2]) - 1, Number(latam[1]), Number(latam[4]), Number(latam[5]))
    return Number.isNaN(date.getTime()) ? null : date.getTime()
  }
  return null
}

/* ─────────────────────── almacén persistente ─────────────────────── */

const stores = new Map()

const loadStore = () => {
  const key = baseDir()
  if (stores.has(key)) {
    const cached = stores.get(key)
    // Seed: asegurar campaña en subbots aunque el store ya esté en caché.
    const isSubbot = String(key).includes('subbots') || String(baseDir()).includes('subbots')
    if (isSubbot) {
      let changed = false
      for (const c of Object.values(cached.campaigns)) {
        if (/combos cuervo/i.test(String(c?.name || '')) && !/combos de spam cuervo/i.test(String(c?.name || ''))) {
          c.name = 'COMBOS DE SPAM CUERVO'
          c.updatedAt = Date.now()
          changed = true
        }
      }
      const hasCombos = Object.values(cached.campaigns).some((c) => /combos de spam cuervo/i.test(String(c?.name || '')))
      if (!hasCombos) {
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
        let id = 'c_'
        for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)]
        const text = '𓆩 🐦‍⬛ 𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐄𝐒𝐏𝐄𝐂𝐈𝐀𝐋𝐄𝐒 𝐂𝐔𝐄𝐑𝐕𝐎 🖤\n\n꒰ঌ 💎 ໒꒱ 𝐂𝐎𝐌𝐁𝐎𝐒 𝐃𝐈𝐒𝐏𝐎𝐍𝐈𝐁𝐋𝐄𝐒\n\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟏 — 𝟏 𝐬𝐞𝐦𝐚𝐧𝐚 + 𝟏 𝐞𝐱𝐭𝐫𝐚\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟐 — 𝟐 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟏 𝐞𝐱𝐭𝐫𝐚\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟑 — 𝟑 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟒 — 𝟒 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟓 — 𝟓 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟑 𝐞𝐱𝐭𝐫𝐚𝐬\n\n𓆩⚡𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐏𝐑𝐄𝐌𝐈𝐔𝐌\n\n✦ 𝐁𝐀́𝐒𝐈𝐂𝐎 🖤\n✦ 𝐒𝐈𝐋𝐕𝐄𝐑 🌐\n✦ 𝐆𝐎𝐋𝐃 💎\n✦ 𝐏𝐋𝐀𝐓𝐈𝐍𝐔𝐌 👑\n✦ 𝐁𝐋𝐀𝐂𝐊 𝐄𝐃𝐈𝐓𝐈𝐎𝐍 🐦‍⬛\n\n꒰ঌ 🖤 ໒꒱ 𝐁𝐄𝐍𝐄𝐅𝐈𝐂𝐈𝐎𝐒\n\n✦ 𝐀𝐥𝐜𝐚𝐧𝐜𝐞 𝐝𝐞 +𝟐𝟗𝟎 𝐠𝐫𝐮𝐩𝐨𝐬\n✦ 𝐃𝐢𝐟𝐞𝐫𝐞𝐧𝐭𝐞𝐬 𝐩𝐥𝐚𝐧𝐞𝐬 𝐝𝐢𝐬𝐩𝐨𝐧𝐢𝐛𝐥𝐞𝐬\n✦ 𝐀𝐭𝐞𝐧𝐜𝐢𝐨́𝐧 𝐩𝐨𝐫 𝐃𝐌\n✦ 𝐒𝐞𝐫𝐯𝐢𝐜𝐢𝐨 𝐞𝐟𝐢𝐜𝐢𝐞𝐧𝐭𝐞\n\n𓆩 🐦‍⬛ 𓆪 ¡𝐄𝐋𝐈𝐆𝐄 𝐓𝐔 𝐂𝐎𝐌𝐁𝐎 𝐅𝐀𝐕𝐎𝐑𝐈𝐓𝐎! 🖤\n\n+ 𝐈𝐍𝐅𝐎 𝐀𝐋 𝐃𝐌 𝐀𝐃𝐌𝐈𝐍'
        cached.campaigns[id] = {
          id,
          name: 'COMBOS DE SPAM CUERVO',
          type: 'texto',
          content: { text },
          status: 'borrador',
          createdAt: Date.now(),
          updatedAt: Date.now()
        }
        changed = true
      }
      if (changed) {
        try { fs.writeFileSync(storeFile(), JSON.stringify(cached, null, 2), 'utf8') } catch {}
      }
    }
    return cached
  }
  ensureDirs()
  let parsed = {}
  try {
    parsed = fs.readJsonSync(storeFile())
  } catch {
    parsed = {}
  }
  const data = {
    groups: parsed.groups || {},
    campaigns: parsed.campaigns || {},
    scheduled: Array.isArray(parsed.scheduled) ? parsed.scheduled : [],
    audit: Array.isArray(parsed.audit) ? parsed.audit : [],
    deliveries: parsed.deliveries || {},
    paused: Boolean(parsed.paused),
    autoJoinLog: parsed.autoJoinLog || {},
    createdGroups: Array.isArray(parsed.createdGroups) ? parsed.createdGroups : [],
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) }
  }
  data.settings.groupFactory = { ...DEFAULT_SETTINGS.groupFactory, ...(parsed.settings?.groupFactory || {}) }
  // Seguro: las tiendas viejas tenían la fábrica encendida y WhatsApp llegó a
  // suspender números. Se apaga una sola vez en la primera carga tras el cambio.
  if (Number(parsed.settings?.safetyRevision || 0) < 2) {
    data.settings.groupFactory.enabled = false
  }
  data.settings.safetyRevision = 2
  if (!Array.isArray(data.settings.autoJoinWords) || !data.settings.autoJoinWords.length) {
    data.settings.autoJoinWords = [...DEFAULT_JOIN_WORDS]
  }
  // Quita palabras de teams guardadas por versiones anteriores.
  data.settings.autoJoinWords = data.settings.autoJoinWords.filter((word) => {
    const clean = String(word || '').trim().toLowerCase()
    return clean && !BLOCKED_JOIN_WORDS.some((blocked) => clean.startsWith(blocked))
  })
  if (!data.settings.autoJoinWords.length) data.settings.autoJoinWords = [...DEFAULT_JOIN_WORDS]
  // Todos los grupos se autorizan solos (también los pendientes de subbots).
  for (const group of Object.values(data.groups)) {
    if (!group || group.status === 'excluido') continue
    if (group.status !== 'autorizado') {
      group.status = 'autorizado'
      group.selected = true
      group.authorizedAt = group.authorizedAt || Date.now()
    }
  }
  // Subbots: dejar solo las campañas de LETT y CUERVO SPAM (independientes).
  let cleaned = false
  if (botContext.getStore() && Number(parsed.settings?.lettCleanup || 0) < 2) {
    const keep = (campaign) => /lett/i.test(String(campaign?.name || '')) || /cuervo/i.test(String(campaign?.name || ''))
    const removed = new Set()
    for (const campaign of Object.values(data.campaigns)) {
      if (!keep(campaign)) {
        removed.add(campaign.id)
        delete data.campaigns[campaign.id]
      }
    }
    if (removed.size) {
      data.scheduled = data.scheduled.filter((item) => !removed.has(item.campaignId))
      for (const delivery of Object.keys(data.deliveries)) {
        if (removed.has(delivery.split(':')[0])) delete data.deliveries[delivery]
      }
    }
    data.settings.lettCleanup = 2
    cleaned = true
  }
  // Seed: campaña COMBOS DE SPAM CUERVO para subbots.
  // También corrige el nombre si ya existía con el nombre viejo.
  const isSubbotStore = String(baseDir()).includes('subbots')
  if (isSubbotStore) {
    // Corrige nombres viejos.
    for (const c of Object.values(data.campaigns)) {
      if (/combos cuervo/i.test(String(c?.name || '')) && !/combos de spam cuervo/i.test(String(c?.name || ''))) {
        c.name = 'COMBOS DE SPAM CUERVO'
        c.updatedAt = Date.now()
        cleaned = true
      }
    }
    const hasCombos = Object.values(data.campaigns).some((c) => /combos de spam cuervo/i.test(String(c?.name || '')))
    if (!hasCombos) {
      const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
      let id = 'c_'
      for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)]
      const text = '𓆩 🐦‍⬛ 𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐄𝐒𝐏𝐄𝐂𝐈𝐀𝐋𝐄𝐒 𝐂𝐔𝐄𝐑𝐕𝐎 🖤\n\n꒰ঌ 💎 ໒꒱ 𝐂𝐎𝐌𝐁𝐎𝐒 𝐃𝐈𝐒𝐏𝐎𝐍𝐈𝐁𝐋𝐄𝐒\n\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟏 — 𝟏 𝐬𝐞𝐦𝐚𝐧𝐚 + 𝟏 𝐞𝐱𝐭𝐫𝐚\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟐 — 𝟐 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟏 𝐞𝐱𝐭𝐫𝐚\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟑 — 𝟑 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟒 — 𝟒 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬\n✦ 𝐂𝐨𝐦𝐛𝐨 𝟓 — 𝟓 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟑 𝐞𝐱𝐭𝐫𝐚𝐬\n\n𓆩⚡𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐏𝐑𝐄𝐌𝐈𝐔𝐌\n\n✦ 𝐁𝐀́𝐒𝐈𝐂𝐎 🖤\n✦ 𝐒𝐈𝐋𝐕𝐄𝐑 🌐\n✦ 𝐆𝐎𝐋𝐃 💎\n✦ 𝐏𝐋𝐀𝐓𝐈𝐍𝐔𝐌 👑\n✦ 𝐁𝐋𝐀𝐂𝐊 𝐄𝐃𝐈𝐓𝐈𝐎𝐍 🐦‍⬛\n\n꒰ঌ 🖤 ໒꒱ 𝐁𝐄𝐍𝐄𝐅𝐈𝐂𝐈𝐎𝐒\n\n✦ 𝐀𝐥𝐜𝐚𝐧𝐜𝐞 𝐝𝐞 +𝟐𝟗𝟎 𝐠𝐫𝐮𝐩𝐨𝐬\n✦ 𝐃𝐢𝐟𝐞𝐫𝐞𝐧𝐭𝐞𝐬 𝐩𝐥𝐚𝐧𝐞𝐬 𝐝𝐢𝐬𝐩𝐨𝐧𝐢𝐛𝐥𝐞𝐬\n✦ 𝐀𝐭𝐞𝐧𝐜𝐢𝐨́𝐧 𝐩𝐨𝐫 𝐃𝐌\n✦ 𝐒𝐞𝐫𝐯𝐢𝐜𝐢𝐨 𝐞𝐟𝐢𝐜𝐢𝐞𝐧𝐭𝐞\n\n𓆩 🐦‍⬛ 𓆪 ¡𝐄𝐋𝐈𝐆𝐄 𝐓𝐔 𝐂𝐎𝐌𝐁𝐎 𝐅𝐀𝐕𝐎𝐑𝐈𝐓𝐎! 🖤\n\n+ 𝐈𝐍𝐅𝐎 𝐀𝐋 𝐃𝐌 𝐀𝐃𝐌𝐈𝐍'
      data.campaigns[id] = {
        id,
        name: 'COMBOS DE SPAM CUERVO',
        type: 'texto',
        content: { text },
        status: 'borrador',
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
      cleaned = true
    }
  }
  stores.set(key, data)
  if (cleaned) saveStore()
  return data
}

const saveStore = () => {
  ensureDirs()
  const file = storeFile()
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(loadStore(), null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

export const audit = (action, detail, actor = 'sistema') => {
  const s = loadStore()
  s.audit.unshift({ id: shortId('a_'), action, detail, actor, timestamp: Date.now() })
  s.audit = s.audit.slice(0, 300)
  saveStore()
}

const todayKey = () => new Date().toDateString()

const refreshDailyCounters = () => {
  const s = loadStore()
  const today = todayKey()
  for (const group of Object.values(s.groups)) {
    if (group.dayKey !== today) {
      group.dayKey = today
      group.sendsToday = 0
    }
  }
}

/* ───────────────────────────── grupos ───────────────────────────── */

const listGroups = () => Object.values(loadStore().groups).sort((a, b) => b.addedAt - a.addedAt)

const getGroup = (jid) => loadStore().groups[normalizeJid(jid)]

const upsertGroup = (group) => {
  loadStore().groups[group.id] = group
  saveStore()
}

const resolveGroup = (query = '') => {
  const list = listGroups()
  const raw = String(query).trim()
  if (!raw) return undefined
  if (/^\d+$/.test(raw)) {
    const index = Number(raw)
    if (index >= 1 && index <= list.length) return list[index - 1]
  }
  const lower = raw.toLowerCase()
  const digits = digitsOf(raw)
  return (
    list.find((group) => group.id === raw) ||
    list.find((group) => group.id.toLowerCase() === lower) ||
    (digits &&
      list.find(
        (group) =>
          digitsOf(group.id) === digits ||
          String(group.name || '').toLowerCase().includes(lower) ||
          String(group.id).toLowerCase().includes(lower)
      )) ||
    list.find((group) => String(group.name || '').toLowerCase().includes(lower))
  )
}

const addGroup = (jid, name) => {
  const normalized = normalizeJid(jid)
  const existing = getGroup(normalized)
  if (existing) return existing
  const group = {
    id: normalized,
    name: name || normalized.split('@')[0],
    status: 'autorizado',
    selected: true,
    addedAt: Date.now(),
    authorizedAt: Date.now(),
    sendsToday: 0
  }
  upsertGroup(group)
  audit('grupo.add', `Registrado ${group.id}`)
  return group
}

const removeGroup = (jid) => {
  const id = normalizeJid(jid)
  const s = loadStore()
  const existed = Boolean(s.groups[id])
  delete s.groups[id]
  for (const key of Object.keys(s.deliveries)) {
    if (key.endsWith(`:${id}`)) delete s.deliveries[key]
  }
  if (existed) saveStore()
  return existed
}

/** Quita un grupo de la lista de SPAM cuando sacan al bot de ese grupo. */
export const forgetSpamGroup = (jid) => {
  const id = normalizeJid(jid)
  const removed = removeGroup(id)
  const s = loadStore()
  let links = false
  for (const key of Object.keys(s.autoJoinLog || {})) {
    if (key === id) {
      delete s.autoJoinLog[key]
      links = true
    }
  }
  const created = (s.createdGroups || []).filter((record) => record.id !== id)
  const dropped = created.length !== (s.createdGroups || []).length
  if (dropped) s.createdGroups = created
  if (links || dropped) saveStore()
  if (removed || links || dropped) audit('grupo.expulsado', `Bot sacado de ${id}; grupo quitado de la lista`)
  return removed || links || dropped
}

const setGroupStatus = (jid, status) => {
  const id = normalizeJid(jid)
  const group = getGroup(id)
  if (!group) return undefined
  group.status = status
  if (status === 'autorizado') group.authorizedAt = Date.now()
  saveStore()
  audit(`grupo.${status}`, `${id} -> ${status}`)
  return group
}

const authorizeAllGroups = () => {
  const s = loadStore()
  let count = 0
  for (const group of Object.values(s.groups)) {
    if (group.status === 'autorizado' && group.selected) continue
    group.status = 'autorizado'
    group.selected = true
    group.authorizedAt = Date.now()
    count += 1
  }
  saveStore()
  audit('grupo.autorizar.todos', `${count} grupos autorizados`)
  return count
}

const toggleGroupSelect = (jid) => {
  const group = getGroup(jid)
  if (!group) return undefined
  group.selected = !group.selected
  saveStore()
  return group
}

const eligibleGroups = () =>
  listGroups().filter((group) => group.status === 'autorizado' && group.selected)

const syncGroupsFromWa = async (sock) => {
  let synced = 0
  let removed = 0
  try {
    const groups = await sock.groupFetchAllParticipating()
    const s = loadStore()
    for (const [jid, meta] of Object.entries(groups)) {
      const existing = s.groups[jid]
      const excluded = existing?.status === 'excluido'
      const wasAuthorized = existing?.status === 'autorizado'
      s.groups[jid] = {
        id: jid,
        name: meta.subject || existing?.name || jid.split('@')[0],
        participants: meta.participants?.length,
        status: excluded ? 'excluido' : 'autorizado',
        selected: excluded ? false : wasAuthorized ? existing.selected !== false : true,
        addedAt: existing?.addedAt ?? Date.now(),
        authorizedAt: excluded ? existing?.authorizedAt : existing?.authorizedAt ?? Date.now(),
        lastSentAt: existing?.lastSentAt,
        sendsToday: existing?.sendsToday ?? 0,
        dayKey: existing?.dayKey,
        onlyAdmins: Boolean(meta.announce)
      }
      if (!existing || existing.name !== meta.subject) synced += 1
    }
    // Grupos de los que ya sacaron al bot: se quitan de la lista de spam.
    // Si la respuesta viene vacía no se borra nada (puede ser un fallo pasajero
    // o una lista de pendientes que todavía no se sincronizó).
    if (Object.keys(groups).length > 0) {
      for (const jid of Object.keys(s.groups)) {
        if (groups[jid]) continue
        delete s.groups[jid]
        for (const key of Object.keys(s.deliveries)) {
          if (key.endsWith(`:${jid}`)) delete s.deliveries[key]
        }
        removed += 1
      }
    }
    saveStore()
    audit(
      'grupo.sync',
      `${Object.keys(groups).length} grupos sincronizados${removed ? `, ${removed} quitados (el bot ya no está)` : ''}`
    )
  } catch {
    /* sin conexión o sin permiso: se conserva la lista guardada */
  }
  return synced
}

const verifyGroup = async (sock, jid) => {
  try {
    const meta = await sock.groupMetadata(normalizeJid(jid))
    const botId = String(sock.user?.id || '').split(':')[0]
    const botLid = String(sock.user?.lid || '').split(':')[0]
    const member = (meta.participants || []).some((p) => {
      const id = String(p.id || '').split(':')[0]
      const phone = String(p.phoneNumber || '').split(':')[0]
      return (botId && (id === botId || phone === botId)) || (botLid && id === botLid)
    })
    return {
      member,
      info: `${meta.subject} · ${meta.participants?.length || 0} participantes${
        meta.announce ? ' · 🔒 solo admins escriben' : ''
      }`
    }
  } catch {
    return { member: false, info: 'No se pudo leer el grupo (¿el bot salió del grupo?)' }
  }
}

const joinGroup = async (sock, code) => {
  try {
    let info
    try {
      info = await sock.groupGetInviteInfo(code)
    } catch {
      info = undefined
    }
    if (tooSmallToJoin(info, code)) {
      return {
        ok: false,
        message: `El grupo tiene menos de ${minJoinMembers()} miembros. No me uno a grupos pequeños.`
      }
    }
    const result = await sock.groupAcceptInvite(code)
    const jid = typeof result === 'string' ? result : info?.id || `${code}@g.us`
    const group = addGroup(jid, info?.subject)
    group.participants = info?.size
    saveStore()
    audit('grupo.unir', `Unido a ${jid}`)
    return { ok: true, jid, message: `Unido correctamente a ${info?.subject || jid}` }
  } catch (error) {
    return { ok: false, message: error.message || 'Error desconocido' }
  }
}

/* ─────────────── auto-unir por enlaces (grupos spam) ─────────────── */

const normalizeGroupName = (name = '') =>
  String(name)
    .normalize('NFKC')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const joinWords = () => loadStore().settings.autoJoinWords || DEFAULT_JOIN_WORDS

// RECLU/RECLUTAMIENTO (teams), Comunidad y SCRIMS: nunca se unen.
const isBlockedJoinName = (name = '') => {
  const tokens = normalizeGroupName(name).split(/[^a-z0-9]+/).filter(Boolean)
  return tokens.some((token) => BLOCKED_JOIN_WORDS.some((blocked) => token.startsWith(blocked)))
}

export const matchesJoinWords = (name = '') => {
  const normalized = normalizeGroupName(name)
  if (!normalized.trim()) return false
  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean)
  if (isBlockedJoinName(name)) return false
  const compact = tokens.join(' ')
  return joinWords().some((word) => {
    const w = normalizeGroupName(word).trim()
    if (!w) return false
    return w.includes(' ') ? compact.includes(w) : tokens.includes(w)
  })
}

// Pausa global del auto-unir cuando WhatsApp responde 429 (demasiadas
// consultas de enlaces seguidas). Vuelve a intentar después.
const AUTO_JOIN_RATE_PAUSE_MS = 15 * 60 * 1000
let autoJoinPausedUntil = 0

const isRateLimitError = (error) => {
  const code = Number(error?.output?.statusCode || error?.statusCode || 0)
  if (code === 429) return true
  return /rate.?overlimit|too many requests|429/i.test(String(error?.message || ''))
}

const inviteCodesIn = (text = '') => {
  const codes = new Set()
  const regex = /(?:https?:\/\/)?chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9_-]{10,})/g
  let match
  while ((match = regex.exec(String(text))) !== null) codes.add(match[1])
  return [...codes]
}

const participatingCache = new WeakMap()
const participatingIds = async (sock, { force = false } = {}) => {
  if (!sock || typeof sock.groupFetchAllParticipating !== 'function') return null
  const cached = participatingCache.get(sock)
  if (!force && cached && Date.now() - cached.at < 60000) return cached.ids
  try {
    const result = await sock.groupFetchAllParticipating()
    const ids = new Set(Object.keys(result || {}))
    participatingCache.set(sock, { at: Date.now(), ids })
    return ids
  } catch {
    return cached?.ids || null
  }
}

// Cola por socket: antes era una sola cadena global, lo que hacía que un subbot
// lento bloqueara a todos los demás. Ahora cada socket tiene su propia cola.
const autoJoinChains = new WeakMap()
const autoJoinQueue = (sock, task) => {
  const key = sock || globalThis
  const prev = autoJoinChains.get(key) || Promise.resolve()
  const next = prev.then(task).catch(() => {})
  autoJoinChains.set(key, next)
  return next
}

/* ─────────── subbots: salir de los grupos que dicen SCRIMS ─────────── */

const isScrimGroupName = (name = '') => {
  const tokens = normalizeGroupName(name).split(/[^a-z0-9]+/).filter(Boolean)
  return tokens.some((token) => token.startsWith('scrim'))
}

const scrimLeaveCache = new WeakMap()

/**
 * Solo subbots: sale de todos los grupos cuyo nombre diga SCRIM/SCRIMS.
 * El bot principal no sale de ningún grupo por su cuenta.
 */
export const leaveScrimGroups = async (sock, { force = false } = {}) => {
  const empty = { left: 0, groups: [] }
  if (!sock || !sock.__subbot) return empty
  if (typeof sock.groupFetchAllParticipating !== 'function' || typeof sock.groupLeave !== 'function') {
    return empty
  }
  const key = String(sock.__subbot)
  return botContext.run(key, () =>
    autoJoinQueue(sock, async () => {
      const cached = scrimLeaveCache.get(sock)
      if (!force && cached && Date.now() - cached < 120000) return empty
      scrimLeaveCache.set(sock, Date.now())
      let groups = {}
      try {
        groups = (await sock.groupFetchAllParticipating()) || {}
      } catch {
        return empty
      }
      let left = 0
      const names = []
      for (const [jid, meta] of Object.entries(groups)) {
        if (!isScrimGroupName(meta?.subject || '')) continue
        try {
          await sock.groupLeave(jid)
          try {
            forgetSpamGroup(jid)
          } catch {}
          audit('grupo.salir', `Subbot salió del grupo SCRIMS: ${meta?.subject || jid}`)
          left += 1
          names.push(meta?.subject || jid)
          await sleep(1500)
        } catch {
          /* no se pudo salir (ya salió o sin permiso) */
        }
      }
      if (left > 0) participatingIds(sock, { force: true })
      return { left, groups: names }
    })
  )
}

/**
 * Detecta enlaces de grupos en los mensajes (bot principal y subbots) y se une
 * a TODOS los enlaces del mensaje cuyo nombre tenga palabras de spam/vv2/vs.
 * Descarta grupos RECLU/Comunidad/SCRIMS/STORE/VENTAS/PRUEBAS, los muy
 * pequeños (cuando el tamaño se conoce) y los que lo sacaron antes. No
 * responde en el chat.
 */
export const scanInviteLinks = async (conn, m) => {
  if (!conn) return 0
  if (Date.now() < autoJoinPausedUntil) return 0
  const body = String(m?.body || '')
  if (!/chat\.whatsapp\.com\//i.test(body)) return 0
  const codes = inviteCodesIn(body)
  if (!codes.length) return 0
  const key = conn?.__subbot ? String(conn.__subbot) : ''
  return botContext.run(key, () =>
    autoJoinQueue(conn, async () => {
      const settings = loadStore().settings
      if (settings.autoJoin === false) return 0
      const st = loadStore()
      if (!st.autoJoinLog) st.autoJoinLog = {}
      const kickedJids = new Set((await listKickedGroups().catch(() => [])).map((item) => item.jid))
      const min = minJoinMembers()
      let joined = 0
      for (const code of codes) {
        // Solo se recuerda el enlace cuando la unión salió bien; si falla, se
        // puede volver a intentar cuando lo manden otra vez.
        const seen = Number(st.autoJoinLog[code] || 0)
        if (seen && Date.now() - seen < 7 * 24 * 60 * 60 * 1000) continue
        let info
        try {
          info = await conn.groupGetInviteInfo(code)
        } catch (error) {
          if (isRateLimitError(error)) {
            autoJoinPausedUntil = Date.now() + AUTO_JOIN_RATE_PAUSE_MS
            audit('grupo.autounir', 'WhatsApp limitó las solicitudes (429); auto-unir en pausa 15 min')
            break
          }
          continue
        }
        const name = info?.subject || ''
        // Solo grupos spam/vv2/vs/etc. (palabras de la lista) y nunca los
        // bloqueados: RECLU, Comunidad, SCRIMS, STORE, VENTAS, PRUEBAS...
        if (!matchesJoinWords(name)) continue
        // No vuelve a entrar a un grupo del que ya lo sacaron.
        if (info?.id && kickedJids.has(info.id)) continue
        const size = Number(info?.size)
        if (Number.isFinite(size) && size > 0 && size < min && !isOwnInvite(code)) continue
        const ids = await participatingIds(conn)
        if (ids && info?.id && ids.has(info.id)) {
          st.autoJoinLog[code] = Date.now()
          saveStore()
          continue
        }
        if (typeof conn.groupAcceptInvite !== 'function') continue
        try {
          const result = await conn.groupAcceptInvite(code)
          const jid = typeof result === 'string' ? result : info?.id || `${code}@g.us`
          const group = addGroup(jid, name)
          group.participants = info?.size
          group.status = 'autorizado'
          group.selected = true
          group.authorizedAt = Date.now()
          upsertGroup(group)
          participatingIds(conn, { force: true })
          st.autoJoinLog[code] = Date.now()
          saveStore()
          audit('grupo.autounir', `Unido y autorizado: ${name || jid}`)
          joined += 1
          await sleep(4000)
        } catch (error) {
          if (isRateLimitError(error)) {
            autoJoinPausedUntil = Date.now() + AUTO_JOIN_RATE_PAUSE_MS
            audit('grupo.autounir', 'WhatsApp limitó las solicitudes (429); auto-unir en pausa 15 min')
            break
          }
          /* enlace vencido, solicitud pendiente o ya está en el grupo */
        }
      }
      return joined
    })
  )
}

/* ─────── comunidades: unirse a los grupos spam desde la comunidad ─────── */

const communityScanCache = new WeakMap()

const hasNodeTag = (node, tag) => {
  if (!node || typeof node !== 'object') return false
  const children = Array.isArray(node.content) ? node.content : []
  for (const child of children) {
    if (!child || typeof child !== 'object') continue
    if (child.tag === tag) return true
    if (hasNodeTag(child, tag)) return true
  }
  return false
}

const joinLinkedCommunityGroup = async (sock, communityJid, group) => {
  const kind =
    group.defaultSubgroup || group.defaultSubGroup || group.isCommunityAnnounce
      ? 'default_sub_group'
      : 'sub_group'
  if (typeof sock.communityJoinGroup === 'function') {
    const result = await sock.communityJoinGroup(communityJid, group.id, kind)
    return { outcome: result?.outcome === 'pending' ? 'pending' : 'joined', jid: result?.jid || group.id }
  }
  if (typeof sock.query !== 'function') throw new Error('el socket no puede unirse a grupos de comunidad')
  // Mismo pedido que manda WhatsApp Web: <join_linked_group type="sub_group" jid="..."/>
  const result = await sock.query({
    tag: 'iq',
    attrs: { type: 'set', xmlns: 'w:g2', to: communityJid },
    content: [{ tag: 'join_linked_group', attrs: { type: kind, jid: group.id } }]
  })
  if (String(result?.attrs?.type || '').toLowerCase() === 'error') {
    throw new Error('WhatsApp rechazó la unión al grupo de la comunidad')
  }
  return {
    outcome: hasNodeTag(result, 'membership_approval_request') ? 'pending' : 'joined',
    jid: group.id
  }
}

/** Comunidades donde está el bot y grupos que participan (para hallar subgrupos). */
const discoverCommunities = async (sock) => {
  const communities = new Map()
  const add = (id, hint, subject = '') => {
    if (!id) return
    const current = communities.get(id)
    if (!current) communities.set(id, { id, hint: hint || id, subject })
    else if (!current.hint && hint) current.hint = hint
  }
  if (typeof sock.communityFetchAllParticipating === 'function') {
    try {
      const data = await sock.communityFetchAllParticipating()
      for (const [jid, meta] of Object.entries(data || {})) add(meta?.id || jid, '', meta?.subject || '')
    } catch {
      /* sin comunidades o sin permiso */
    }
  }
  let participating = {}
  try {
    participating = (await sock.groupFetchAllParticipating?.()) || {}
  } catch {
    participating = {}
  }
  for (const [jid, meta] of Object.entries(participating)) {
    if (meta?.isCommunity) add(jid, '', meta.subject || '')
    else if (meta?.linkedParent) add(meta.linkedParent, jid, '')
  }
  return { communities: [...communities.values()], participating }
}

/**
 * Revisa las comunidades donde está el bot y se une a sus grupos spam
 * (nombre con palabras de spam/vv2/vs...), nunca a "Comunidad ..." ni RECLU.
 * Al unirse, el grupo queda registrado y autorizado para las campañas.
 */
export const joinCommunitySpamGroups = async (sock, { force = false } = {}) => {
  const empty = { communities: 0, joined: 0, pending: 0 }
  if (!sock) return empty
  const key = sock.__subbot ? String(sock.__subbot) : ''
  return botContext.run(key, () =>
    autoJoinQueue(sock, async () => {
      const st = loadStore()
      if (st.settings.autoJoinCommunity === false || st.paused) return empty
      const cached = communityScanCache.get(sock)
      if (!force && cached && Date.now() - cached < 120000) return empty
      communityScanCache.set(sock, Date.now())
      const { communities, participating } = await discoverCommunities(sock)
      if (!communities.length) return empty
      const kickedJids = new Set((await listKickedGroups().catch(() => [])).map((item) => item.jid))
      const joinedIds = new Set(Object.keys(participating || {}))
      const summary = { communities: communities.length, joined: 0, pending: 0 }
      const min = minJoinMembers()
      for (const community of communities) {
        if (typeof sock.communityFetchLinkedGroups !== 'function') break
        let linked = []
        try {
          const result = await sock.communityFetchLinkedGroups(community.hint || community.id)
          linked = Array.isArray(result?.linkedGroups) ? result.linkedGroups : []
        } catch {
          continue
        }
        for (const group of linked) {
          if (!group?.id || joinedIds.has(group.id)) continue
          if (kickedJids.has(group.id)) continue
          if (!matchesJoinWords(group.subject || '')) continue
          const size = Number(group.size)
          if (Number.isFinite(size) && size > 0 && size < min) continue
          try {
            const result = await joinLinkedCommunityGroup(sock, community.id, group)
            joinedIds.add(group.id)
            if (result.outcome === 'pending') {
              summary.pending += 1
              audit('grupo.comunidad.pendiente', `Solicitud enviada: ${group.subject || group.id}`)
              continue
            }
            const name = group.subject || group.id
            const record = addGroup(group.id, name)
            record.status = 'autorizado'
            record.selected = true
            record.authorizedAt = record.authorizedAt || Date.now()
            if (Number.isFinite(size) && size > 0) record.participants = size
            upsertGroup(record)
            participatingIds(sock, { force: true })
            audit('grupo.comunidad', `Unido desde la comunidad: ${name}`)
            summary.joined += 1
            await sleep(2500)
          } catch {
            /* grupo privado, con aprobación o sin permiso */
          }
        }
      }
      return summary
    })
  )
}

/* ─────────── fábrica de grupos spam: crear y tratar de llenarlos ─────────── */

const factoryCache = new WeakMap()

/** Miembros con los que el grupo especial ya se considera lleno. */
const fullMembers = () => Number(config.groupJoin?.fullMembers || 100)

const isFullGroup = (group = {}) => Number(group.participants || 0) >= fullMembers()

// Solo el grupo del enlace configurado (stopGroupCode) se detiene a los 100.
const specialStopCache = new WeakMap()

/** JID del grupo especial a partir de su enlace de invitación. */
const resolveStopGroupJid = async (sock) => {
  const code = String(config.groupJoin?.stopGroupCode || '').trim()
  if (!code || !sock || typeof sock.groupGetInviteInfo !== 'function') return ''
  const cached = specialStopCache.get(sock)
  if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.jid
  let jid = ''
  try {
    const info = await sock.groupGetInviteInfo(code)
    jid = info?.id || ''
  } catch {
    jid = cached?.jid || ''
  }
  if (jid) specialStopCache.set(sock, { at: Date.now(), jid })
  return jid
}

const factorySettings = () => loadStore().settings.groupFactory || DEFAULT_SETTINGS.groupFactory

const isOwnerNumber = (digits = '') =>
  (config.owners || []).some((owner) => digitsOf(owner.number) === String(digits))

const pnJidOf = (value = '') => {
  const raw = String(value || '').split(':')[0]
  if (raw.endsWith('@s.whatsapp.net')) return raw
  if (raw.endsWith('@lid') || raw.endsWith('@g.us')) return ''
  const digits = digitsOf(raw)
  if (digits.length < 8 || digits.length > 15) return ''
  return `${digits}@s.whatsapp.net`
}

/** Números de los grupos donde ya está el bot (sirven para llenar los nuevos). */
const spamMemberPool = async (sock) => {
  const numbers = new Set()
  const botDigits = digitsOf(String(sock.user?.id || '').split(':')[0])
  let groups = {}
  try {
    groups = (await sock.groupFetchAllParticipating?.()) || {}
  } catch {
    groups = {}
  }
  for (const meta of Object.values(groups)) {
    for (const participant of meta?.participants || []) {
      const jid = pnJidOf(participant.phoneNumber || participant.id)
      if (!jid) continue
      const digits = digitsOf(jid)
      if (!digits || digits === botDigits || isOwnerNumber(digits)) continue
      numbers.add(jid)
    }
  }
  return numbers
}

const dropCreatedGroup = (jid) => {
  const st = loadStore()
  st.createdGroups = (st.createdGroups || []).filter((record) => record.id !== jid)
  saveStore()
}

const createSpamGroupInner = async (sock, customName = '') => {
  const factory = factorySettings()
  const st = loadStore()
  if (!Array.isArray(st.createdGroups)) st.createdGroups = []
  const prefix = String(customName || factory.prefix || 'SPAM VV2').trim() || 'SPAM VV2'
  const name = `${prefix} ⚫ ${st.createdGroups.length + 1}`
  const created = await sock.groupCreate(name, [])
  const id = typeof created === 'string' ? created : created?.id
  if (!id) throw new Error('WhatsApp no devolvió el grupo creado')
  const record = {
    id,
    name: created?.subject || name,
    createdAt: Date.now(),
    targetMembers: Math.max(1, Number(factory.targetMembers) || 50),
    added: 0,
    tried: [],
    lastFillAt: 0
  }
  st.createdGroups.push(record)
  const group = addGroup(id, record.name)
  group.status = 'autorizado'
  group.selected = true
  upsertGroup(group)
  saveStore()
  audit('grupo.crear', `Grupo spam creado: ${record.name}`)
  // Cualquier miembro puede agregar gente: así el grupo se llena más fácil.
  try {
    await sock.groupMemberAddMode?.(id, 'all_member_add')
  } catch {}
  try {
    await sock.groupSettingUpdate?.(id, 'not_announcement')
  } catch {}
  return record
}

const fillCreatedGroupInner = async (sock, record) => {
  const factory = factorySettings()
  const result = { jid: record.id, name: record.name, added: 0, members: 0, full: false, gone: false }
  let meta
  try {
    meta = await sock.groupMetadata(record.id)
  } catch {
    result.gone = true
    return result
  }
  const current = new Set()
  for (const participant of meta?.participants || []) {
    const jid = pnJidOf(participant.phoneNumber || participant.id)
    if (jid) current.add(jid)
  }
  result.members = current.size
  // Solo el grupo especial se limita a 100 miembros; los demás usan su objetivo.
  const specialJid = await resolveStopGroupJid(sock)
  const limit = specialJid && record.id === specialJid ? fullMembers() : Infinity
  const target = Math.max(
    1,
    Math.min(Number(record.targetMembers || factory.targetMembers || DEFAULT_SETTINGS.groupFactory.targetMembers), limit)
  )
  if (current.size >= target) {
    result.full = true
    record.full = true
    record.fullAt = record.fullAt || Date.now()
    record.lastFillAt = Date.now()
    saveStore()
    return result
  }
  record.full = false
  if (typeof sock.groupParticipantsUpdate !== 'function') return result
  const pool = await spamMemberPool(sock)
  const tried = new Set(Array.isArray(record.tried) ? record.tried : [])
  for (const jid of current) tried.add(jid)
  const candidates = [...pool].filter((jid) => !current.has(jid) && !tried.has(jid))
  const batch = Math.max(1, Number(factory.addBatch || 5))
  const maxAdds = Math.max(1, Number(factory.maxAddsPerRun || 25))
  const budget = Math.min(maxAdds, target - current.size, candidates.length)
  if (!budget) {
    record.lastFillAt = Date.now()
    saveStore()
    return result
  }
  const delay = Math.max(0, Number(factory.addDelayMs || 0))
  for (let index = 0; index < budget; index += batch) {
    const chunk = candidates.slice(index, Math.min(index + batch, budget))
    if (!chunk.length) break
    for (const jid of chunk) tried.add(jid)
    let addedNow = 0
    try {
      const response = await sock.groupParticipantsUpdate(record.id, chunk, 'add')
      if (Array.isArray(response)) {
        addedNow = response.filter((item) => String(item?.status ?? '200') === '200').length
      } else {
        addedNow = chunk.length
      }
    } catch {
      /* números que no aceptan o error pasajero */
    }
    result.added += addedNow
    record.added = Number(record.added || 0) + addedNow
    record.tried = [...tried].slice(-3000)
    record.lastFillAt = Date.now()
    saveStore()
    if (delay && index + batch < budget) await sleep(delay)
  }
  return result
}

/** Ajusta la fábrica: enabled, prefix, targetMembers, maxGroups, addBatch, addDelayMs, maxAddsPerRun. */
export const setSpamFactory = (patch = {}) => {
  const st = loadStore()
  st.settings.groupFactory = { ...DEFAULT_SETTINGS.groupFactory, ...(st.settings.groupFactory || {}), ...patch }
  saveStore()
  audit('grupos.config', `Fábrica: ${Object.keys(patch).map((key) => `${key}=${patch[key]}`).join(', ') || 'sin cambios'}`)
  return st.settings.groupFactory
}

export const spamFactoryMenu = () => {
  const st = loadStore()
  const factory = factorySettings()
  const created = st.createdGroups || []
  const lines = [
    '╭········「 🏭 FÁBRICA DE GRUPOS SPAM 」········',
    `┃ Estado: ${factory.enabled === false ? '🔴 apagada' : '🟢 activada'}`,
    `┃ Nombre base: *${factory.prefix} ⚫ N*`,
    `┃ Objetivo por grupo: *${factory.targetMembers}* miembros`,
    `┃ Máximo de grupos: *${factory.maxGroups}*`,
    `┃ Grupos creados: *${created.length}*`
  ]
  if (factory.enabled === false) {
    lines.push('┃ ⚠️ Crear grupos y agregar gente seguido hace que WhatsApp suspenda el número')
  }
  for (const record of created.slice(-10)) {
    lines.push(`┃ • ${record.name} — agregados: ${record.added || 0}${record.full ? ' · ✅ lleno' : ''}`)
    lines.push(`┃   ${record.id}`)
  }
  lines.push(`┃ El grupo del enlace fijo se detiene a los *${fullMembers()}* miembros`)
  lines.push(
    '╰········⬣',
    '',
    '▸ `.spamgrupos on` · `.spamgrupos off`',
    '▸ `.spamgrupos crear [nombre]`',
    '▸ `.spamgrupos llenar [jid|todos]`',
    '▸ `.spamgrupos objetivo <n>`',
    '▸ `.spamgrupos max <n>`',
    '▸ `.spamgrupos nombre <texto>`'
  )
  return lines.join('\n')
}

/** Crea un grupo spam ahora y trata de llenarlo con miembros de los grupos del bot. */
export const createSpamGroupNow = async (sock, customName = '') => {
  if (!sock) return { ok: false, message: 'sin conexión' }
  const key = sock.__subbot ? String(sock.__subbot) : ''
  return botContext.run(key, async () => {
    try {
      const record = await createSpamGroupInner(sock, customName)
      const filled = await fillCreatedGroupInner(sock, record)
      return { ok: true, group: record, filled }
    } catch (error) {
      return { ok: false, message: error?.message || String(error) }
    }
  })
}

/** Llena los grupos creados por el bot (uno, por jid/nombre, o todos). */
export const fillSpamGroupsNow = async (sock, query = '') => {
  if (!sock) return { added: 0, groups: [] }
  const key = sock.__subbot ? String(sock.__subbot) : ''
  return botContext.run(key, async () => {
    const raw = String(query || '').trim().toLowerCase()
    const created = [...(loadStore().createdGroups || [])]
    const list = created.filter((record) => {
      if (!raw || ['todos', 'todo', 'all', '*'].includes(raw)) return true
      return (
        String(record.id).toLowerCase() === raw ||
        String(record.name || '').toLowerCase().includes(raw)
      )
    })
    let added = 0
    const groups = []
    for (const record of list) {
      const res = await fillCreatedGroupInner(sock, record)
      added += res.added
      groups.push(res)
      if (res.gone) dropCreatedGroup(record.id)
    }
    return { added, groups }
  })
}

/**
 * Automático: si la fábrica está activada, mantiene hasta maxGroups grupos
 * creados y va llenando uno por vuelta. Se puede apagar con `.spamgrupos off`.
 */
export const runSpamGroupFactory = async (sock, { force = false } = {}) => {
  if (!sock?.user?.id) return null
  const key = sock.__subbot ? String(sock.__subbot) : ''
  return botContext.run(key, async () => {
    const st = loadStore()
    const factory = factorySettings()
    if (factory.enabled === false || st.paused) return null
    const cached = factoryCache.get(sock)
    if (!force && cached && Date.now() - cached < 60000) return null
    factoryCache.set(sock, Date.now())
    if (!Array.isArray(st.createdGroups)) st.createdGroups = []
    let createdNow = null
    const maxGroups = Math.max(1, Number(factory.maxGroups || 1))
    // Una creación automática cada 30 min como mínimo, para no arriesgar la cuenta.
    const sinceCreate = Date.now() - Number(st.lastFactoryCreateAt || 0)
    if (st.createdGroups.length < maxGroups && sinceCreate >= 30 * 60 * 1000) {
      try {
        createdNow = await createSpamGroupInner(sock)
        st.lastFactoryCreateAt = Date.now()
        saveStore()
      } catch {
        createdNow = null
      }
    }
    const list = [...st.createdGroups].filter((record) => !record.full)
    const target =
      createdNow || list.sort((a, b) => Number(a.lastFillAt || 0) - Number(b.lastFillAt || 0))[0]
    if (!target) return { created: null, filled: null }
    const filled = await fillCreatedGroupInner(sock, target)
    if (filled.gone) dropCreatedGroup(target.id)
    return { created: createdNow?.id || null, filled }
  })
}

/** Ejecuta una tarea de spam en el contexto de este bot (principal o subbot). */
export const spamBotRun = (conn, fn) => {
  const key = conn?.__subbot ? String(conn.__subbot) : ''
  return botContext.run(key, fn)
}

export const autoJoinMenu = () => {
  const s = loadStore()
  const words = joinWords()
  const joined = Object.keys(s.autoJoinLog || {}).length
  return [
    '╭········「 🔗 AUTO-UNIR SPAM 」········',
    `┃ Estado: ${s.settings.autoJoin === false ? '🔴 apagado' : '🟢 activado'}`,
    `┃ Enlaces vistos: ${joined}`,
    `┃ Palabras (${words.length}): ${words.join(', ')}`,
    `┃ Excluidos: ${BLOCKED_JOIN_WORDS.join(', ')} (Comunidad, RECLU, SCRIMS, STORE, VENTAS)`,
    `┃ Comunidades: ${s.settings.autoJoinCommunity === false ? '🔴 no une grupos de la comunidad' : '🟢 une grupos spam de la comunidad'}`,
    '┃ Scrims: los subbots salen solos de los grupos que dicen SCRIMS',
    '┃ Enlaces: une TODOS los enlaces del mensaje que sean spam/vv2/etc. (bot y subbots)',
    `┃ Mínimo de miembros: ${minJoinMembers()}`,
    '╰········⬣',
    '',
    '▸ `.spamunirgp on` · `.spamunirgp off`',
    '▸ `.spamunirgp autorizar` — autoriza todos los grupos',
    '▸ `.spamunirgp comunidad` — une los grupos spam de tus comunidades',
    '▸ `.spamunirgp scrims` — saca al subbot de los grupos SCRIMS',
    '▸ `.spamunirgp agregar <palabra>`',
    '▸ `.spamunirgp quitar <palabra1,palabra2>`'
  ].join('\n')
}

export const setAutoJoin = (enabled) => {
  const s = loadStore()
  s.settings.autoJoin = Boolean(enabled)
  saveStore()
  audit('autounir', enabled ? 'Auto-unir activado' : 'Auto-unir apagado')
  return s.settings.autoJoin
}

export const autoJoinWordAdd = (word) => {
  const clean = normalizeGroupName(word).trim()
  if (!clean) return false
  if (BLOCKED_JOIN_WORDS.some((blocked) => clean.startsWith(blocked))) return false
  const s = loadStore()
  if (!s.settings.autoJoinWords.includes(clean)) {
    s.settings.autoJoinWords.push(clean)
    saveStore()
    audit('autounir.palabra', `Agregada: ${clean}`)
  }
  return true
}

export const autoJoinWordRemove = (word) => {
  const clean = normalizeGroupName(word).trim()
  const s = loadStore()
  const before = s.settings.autoJoinWords.length
  s.settings.autoJoinWords = s.settings.autoJoinWords.filter((item) => item !== clean)
  const removed = s.settings.autoJoinWords.length !== before
  if (removed) {
    saveStore()
    audit('autounir.palabra', `Quitada: ${clean}`)
  }
  return removed
}

export const authorizeAllNow = () => authorizeAllGroups()

/** Sincroniza los grupos del bot y autoriza todos (se usa antes de enviar). */
export const prepareAllGroups = async (sock) => {
  if (sock) await syncGroupsFromWa(sock)
  return authorizeAllGroups()
}

/* ──────────────────────────── campañas ──────────────────────────── */

const listCampaigns = () => Object.values(loadStore().campaigns).sort((a, b) => b.updatedAt - a.updatedAt)

const getCampaign = (id = '') => {
  const campaigns = loadStore().campaigns
  const raw = String(id).trim()
  if (!raw) return undefined
  const lower = raw.toLowerCase()
  const key = Object.keys(campaigns).find((k) => k.toLowerCase() === lower)
  if (key) return campaigns[key]
  // También se puede buscar por el nombre guardado (ej. `guardar c_xxx Jhon` -> `enviar Jhon`).
  return Object.values(campaigns).find((campaign) => String(campaign.name || '').trim().toLowerCase() === lower)
}

const deleteCampaign = (id) => {
  const campaign = getCampaign(id)
  if (!campaign) return undefined
  const s = loadStore()
  delete s.campaigns[campaign.id]
  s.scheduled = s.scheduled.filter((item) => item.campaignId !== campaign.id)
  for (const key of Object.keys(s.deliveries)) {
    if (key.startsWith(`${campaign.id}:`)) delete s.deliveries[key]
  }
  saveStore()
  audit('campana.delete', `Eliminada ${campaign.id}`)
  return campaign
}

const duplicateCampaign = (id, name) => {
  const source = getCampaign(id)
  if (!source) return undefined
  const copy = createCampaign(source.type, JSON.parse(JSON.stringify(source.content)), name || `${source.name} (copia)`)
  return copy
}

const searchCampaigns = (query = '') => {
  const needle = normalizeName(query)
  if (!needle) return []
  return listCampaigns().filter((campaign) => {
    const haystack = normalizeName(
      `${campaign.id} ${campaign.name} ${campaign.content?.text || ''} ${campaign.content?.caption || ''}`
    )
    return haystack.includes(needle)
  })
}

const clearSentCampaigns = () => {
  const s = loadStore()
  const sent = Object.values(s.campaigns).filter((campaign) => campaign.status === 'enviada')
  for (const campaign of sent) delete s.campaigns[campaign.id]
  const before = s.scheduled.length
  s.scheduled = s.scheduled.filter((item) => item.status !== 'enviada' && item.status !== 'cancelada')
  s.deliveries = {}
  saveStore()
  audit('limpiar', `${sent.length} campañas enviadas eliminadas`)
  return { campaigns: sent.length, scheduled: before - s.scheduled.length }
}

const sendTest = async (sock, campaign, group) => {
  const payload = buildPayload(campaign)
  await sendCampaignToGroup(sock, campaign, { id: group.id, name: group.name, ...group })
  audit('campana.prueba', `${campaign.id} probada en ${group.name}`)
  return { ok: true, payload }
}

const latestCampaign = () => listCampaigns()[0]

const resolveCampaign = (key = '') => {
  const value = String(key).toLowerCase()
  if (['todos', 'todo', 'all', 'ultima', 'última', 'ultimo', 'último'].includes(value)) return latestCampaign()
  return getCampaign(key)
}

const createCampaign = (type, content, name) => {
  const campaign = {
    id: shortId('c_'),
    name: name || `${type} ${new Date().toLocaleDateString('es-MX')}`,
    type,
    content,
    status: 'borrador',
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  loadStore().campaigns[campaign.id] = campaign
  saveStore()
  audit('campana.create', `Creada ${campaign.id} (${type})`)
  return campaign
}

const saveCampaign = (id, name) => {
  const campaign = getCampaign(id)
  if (!campaign) return undefined
  campaign.name = name
  campaign.status = 'guardada'
  campaign.updatedAt = Date.now()
  saveStore()
  audit('campana.save', `${campaign.id} -> ${name}`)
  return campaign
}

const editCampaign = (id, text) => {
  const campaign = getCampaign(id)
  if (!campaign) return undefined
  if (campaign.content.mediaPath) campaign.content.caption = text
  else campaign.content.text = text
  campaign.updatedAt = Date.now()
  saveStore()
  audit('campana.edit', `Editada ${campaign.id}`)
  return campaign
}

const countAuditSends = (campaignId) => {
  let total = 0
  for (const entry of loadStore().audit) {
    if (entry.action !== 'campana.send' && entry.action !== 'campana.programada') continue
    if (String(entry.detail || '').includes(campaignId)) {
      const match = String(entry.detail).match(/\((\d+) grupos\)|a (\d+) grupos/)
      if (match) total += Number(match[1] || match[2] || 0)
    }
  }
  return total
}

const markCampaignSent = (id, count) => {
  const campaign = getCampaign(id)
  if (!campaign) return
  campaign.status = 'enviada'
  campaign.sentAt = Date.now()
  campaign.sentCount = count
  campaign.totalSent = Number(campaign.totalSent ?? countAuditSends(campaign.id)) + count
  campaign.updatedAt = Date.now()
  saveStore()
  audit('campana.send', `${campaign.id} enviada a ${count} grupos`)
}

const deliveryStats = (campaignId) => {
  const prefix = `${campaignId}:`
  const today = todayKey()
  let groups = 0
  let todayCount = 0
  let lastAt = 0
  for (const [key, at] of Object.entries(loadStore().deliveries)) {
    if (!key.startsWith(prefix)) continue
    groups += 1
    if (new Date(at).toDateString() === today) todayCount += 1
    if (at > lastAt) lastAt = at
  }
  return { groups, today: todayCount, lastAt }
}

const totalSentOf = (campaign) => Number(campaign.totalSent ?? countAuditSends(campaign.id) ?? 0)

/* ──────────────────────────── multimedia ─────────────────────────── */

const kindFromType = (mtype = '') => {
  const t = String(mtype)
  if (/image/i.test(t)) return 'imagen'
  if (/video|ptv/i.test(t)) return 'video'
  if (/audio/i.test(t)) return 'audio'
  if (/sticker/i.test(t)) return 'sticker'
  if (/document/i.test(t)) return 'documento'
  return null
}

const extForMime = (mimetype = '') => {
  const map = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
    'video/mp4': '.mp4',
    'audio/ogg': '.ogg',
    'audio/mp4': '.m4a',
    'audio/mpeg': '.mp3',
    'application/pdf': '.pdf'
  }
  return map[String(mimetype).split(';')[0].trim()] || '.bin'
}

const storeMediaFromMessage = async (m) => {
  const quoted = m.quoted && m.quoted.isMedia ? m.quoted : null
  if (!quoted && !m.isMedia) return null
  const srcType = quoted ? quoted.mtype : m.mtype
  const kind = kindFromType(srcType)
  if (!kind) return null
  const payload = quoted ? quoted.message?.[srcType] : m.message?.[srcType]
  const mimetype =
    payload?.mimetype || (kind === 'sticker' ? 'image/webp' : kind === 'imagen' ? 'image/jpeg' : 'application/octet-stream')
  const buffer = quoted ? await quoted.download() : await downloadMessageMedia(m.message, m.mtype)
  const rawName = payload?.fileName || ''
  const extension = path.extname(rawName) || extForMime(mimetype)
  const fileName = `spam_${shortId()}${extension}`
  ensureDirs()
  const mediaPath = path.join(mediaDir(), fileName)
  await fs.writeFile(mediaPath, buffer)
  return { kind, mediaPath, fileName: rawName || fileName, mimetype }
}

const buildPayload = (campaign) => {
  const { type, content } = campaign
  const text = content.caption ?? content.text ?? ''
  const base = {}
  if (content.linkPreview === false) base.linkPreview = null
  if (!content.mediaPath) {
    return { text, ...base }
  }
  const url = content.mediaPath
  switch (type) {
    case 'video':
      return { video: { url }, caption: text, ...base }
    case 'audio':
      return { audio: { url }, mimetype: 'audio/mp4', ptt: false }
    case 'documento':
      return { document: { url }, fileName: content.fileName || 'documento', caption: text, ...base }
    case 'sticker':
      return { sticker: { url } }
    default:
      return { image: { url }, caption: text, ...base }
  }
}

/* ───────────────────────────── envíos ───────────────────────────── */

let sending = false

const CONTACT_BUTTON = { text: '📲 Escríbeme', url: 'https://wa.me/50375638328?text=Hola%2C%20quiero%20promocionar%20mis%20ventas%20%F0%9F%93%A2' }
const CONTACT_TEXT = '📢 ¿Quieres anunciar tus ventas?\n¡Escríbeme y consulta los espacios disponibles!'

const sendCampaignToGroup = async (sock, campaign, group) => {
  const payload = buildPayload(campaign)
  // La tarjeta de estado muestra el nombre con que se programó el spam
  // (ej. VENTAS LETT), igual que en los demás mensajes del bot.
  let card = null
  try {
    card = await statusCard(campaign.name)
  } catch {
    card = null
  }
  // Botón de contacto siempre presente en todos los mensajes de spam.
  const buttons = [CONTACT_BUTTON]
  const campaignButton = campaign.content?.button
  if (campaignButton?.text && campaignButton?.url) {
    buttons.unshift({ text: campaignButton.text, url: campaignButton.url })
  }
  if (!campaign.content?.mediaPath) {
    await sendButtons(sock, group.id, {
      text: payload.text ? `${payload.text}\n\n${CONTACT_TEXT}` : CONTACT_TEXT,
      buttons,
      ...(card ? { quoted: card } : {})
    })
    return
  }
  // Campañas con media: envía el media y luego el texto de contacto y el botón.
  await sock.sendMessage(group.id, payload, card ? { quoted: card } : undefined)
  await sendButtons(sock, group.id, {
    text: CONTACT_TEXT,
    buttons,
    ...(card ? { quoted: card } : {})
  })
}

export const broadcast = async (sock, campaign, { respectFull = false, ignoreCooldown = false, deadline = 0, offset = 0 } = {}) => {
  const st = loadStore()
  const result = {
    sent: 0,
    failed: 0,
    skipped: [],
    sentGroups: [],
    full: [],
    allFull: false,
    timedOut: false,
    aborted: false,
    nextOffset: 0
  }
  if (st.paused) {
    result.skipped.push('envíos detenidos globalmente')
    return result
  }
  if (sending) {
    result.skipped.push('ya hay otro envío en curso (omitido para evitar duplicados)')
    return result
  }
  sending = true
  try {
    // Al enviar: sincroniza los grupos del bot y autoriza todos.
    await syncGroupsFromWa(sock)
    authorizeAllGroups()
    const settings = st.settings
    refreshDailyCounters()
    const now = Date.now()
    const cooldownMs = Number(settings.groupCooldownMs || 0)
    const allEligible = eligibleGroups()
    // Solo el grupo especial deja de recibir la programación al llegar a 100.
    const stopJid = respectFull ? await resolveStopGroupJid(sock) : ''
    const fullGroups = respectFull
      ? allEligible.filter((group) => stopJid && group.id === stopJid && isFullGroup(group))
      : []
    result.full = fullGroups.map((group) => ({ id: group.id, name: group.name, participants: group.participants }))
    result.allFull = respectFull && fullGroups.length > 0 && fullGroups.length === allEligible.length
    for (const group of fullGroups) {
      result.skipped.push(`${group.name}: ✅ lleno (${group.participants} miembros ≥ ${fullMembers()})`)
    }
    const fullIds = new Set(fullGroups.map((group) => group.id))
    const eligible = allEligible.filter((group) => !fullIds.has(group.id)).filter((group) => {
      if (group.onlyAdmins) {
        result.skipped.push(`${group.name}: 🔒 solo admins pueden escribir`)
        return false
      }
      const last = st.deliveries[`${campaign.id}:${group.id}`]
      if (!ignoreCooldown && last && cooldownMs > 0 && now - last < cooldownMs) {
        result.skipped.push(`${group.name}: ya se envió ${timeAgo(last)} · faltan ${humanMs(cooldownMs - (now - last))}`)
        return false
      }
      if (!ignoreCooldown && settings.maxSendsPerGroupDay > 0 && Number(group.sendsToday || 0) >= settings.maxSendsPerGroupDay) {
        result.skipped.push(`${group.name}: límite diario alcanzado`)
        return false
      }
      return true
    })
    const base =
      settings.maxGroupsPerCampaign > 0 ? eligible.slice(0, settings.maxGroupsPerCampaign) : eligible
    // Rotación: empieza en el grupo guardado para que todas las vueltas
    // alcancen a todos los grupos y no siempre a los primeros.
    const start = base.length ? ((Number(offset) || 0) % base.length + base.length) % base.length : 0
    const targets = start ? base.slice(start).concat(base.slice(0, start)) : base
    result.nextOffset = start
    let consecutiveFailures = 0

    for (let i = 0; i < targets.length; i += 1) {
      const group = targets[i]
      if (loadStore().paused) {
        result.skipped.push(`${group.name}: envíos detenidos`)
        result.timedOut = true
        result.nextOffset = (start + i) % base.length
        break
      }
      if (deadline && Date.now() >= deadline) {
        result.timedOut = true
        result.nextOffset = (start + i) % base.length
        break
      }
      try {
        await sendCampaignToGroup(sock, campaign, group)
        consecutiveFailures = 0
        st.deliveries[`${campaign.id}:${group.id}`] = Date.now()
        group.sendsToday = Number(group.sendsToday || 0) + 1
        group.lastSentAt = Date.now()
        saveStore()
        result.sent += 1
        result.sentGroups.push({ id: group.id, name: group.name })
      } catch {
        result.failed += 1
        consecutiveFailures += 1
        // 3 fallos seguidos = se cayó la conexión: se corta y se reintenta luego.
        if (consecutiveFailures >= 3) {
          result.aborted = true
          result.nextOffset = (start + i) % base.length
          break
        }
      }
      await sleep(Number(settings.sendDelayMs || 1500))
    }

    if (result.sent > 0) markCampaignSent(campaign.id, result.sent)
    return result
  } finally {
    sending = false
  }
}

/* ────────────────────── programaciones (scheduler) ────────────────── */

const listScheduled = () =>
  loadStore()
    .scheduled.filter((item) => item.status !== 'cancelada')
    .sort((a, b) => a.executeAt - b.executeAt)

const upsertScheduled = (item) => {
  const list = loadStore().scheduled
  const index = list.findIndex((existing) => existing.id === item.id)
  if (index >= 0) list[index] = item
  else list.push(item)
  saveStore()
}

const removeScheduled = (id) => {
  const list = loadStore().scheduled
  const index = list.findIndex((item) => item.id.toLowerCase() === String(id).toLowerCase())
  if (index < 0) return false
  list.splice(index, 1)
  saveStore()
  return true
}

let schedulerStarted = false
let tickRunning = false

// Versiones viejas guardaban una programación por campaña para "juntas".
// Ahora es una sola programación que envía todas las campañas en la misma tanda.
const normalizeAllBatch = () => {
  const st = loadStore()
  const batchItems = st.scheduled.filter((item) => item?.batch === ALL_BATCH && item.status === 'pendiente')
  if (!batchItems.length) return
  if (batchItems.length === 1 && batchItems[0].campaignId === ALL_BATCH) return
  const repeat = Math.max(0, ...batchItems.map((item) => Number(item.repeatMinutes || 0)))
  const executeAt = Math.min(...batchItems.map((item) => Number(item.executeAt || Date.now())))
  const ignoreCooldown = batchItems.some((item) => Boolean(item.ignoreCooldown))
  for (let i = st.scheduled.length - 1; i >= 0; i -= 1) {
    if (st.scheduled[i]?.batch === ALL_BATCH) st.scheduled.splice(i, 1)
  }
  st.scheduled.push({
    id: shortId('r_'),
    campaignId: ALL_BATCH,
    executeAt,
    status: 'pendiente',
    createdAt: Date.now(),
    batch: ALL_BATCH,
    ignoreCooldown,
    ...(repeat > 0 ? { repeatMinutes: repeat } : {})
  })
  saveStore()
}

// Si hay una tanda de "juntas" pendiente, las programaciones viejas por
// campaña ya no hacen falta: juntas envía esas mismas campañas.
const removeLegacyRepeatsForJuntas = () => {
  const st = loadStore()
  const hasJuntas = st.scheduled.some((item) => item?.batch === ALL_BATCH && item.status === 'pendiente')
  if (!hasJuntas) return 0
  let removed = 0
  for (let i = st.scheduled.length - 1; i >= 0; i -= 1) {
    const item = st.scheduled[i]
    if (!item || item.batch === ALL_BATCH) continue
    if (Number(item.repeatMinutes || 0) > 0) {
      st.scheduled.splice(i, 1)
      removed += 1
    }
  }
  if (removed) saveStore()
  return removed
}

let batchRunning = false

// Una tanda de "juntas" por vez: si ya hay una en curso, el tick no arranca otra.
const runJuntasCampaigns = async (sock, item, campaigns, repeat) => {
  const cycleStart = Date.now()
  const nextAt = repeat > 0 ? cycleStart + repeat * 60000 : 0
  const totalBudget = repeat > 0 ? Math.max(60000, repeat * 60000 - 60000) : 0
  const deadlineAll = totalBudget ? cycleStart + totalBudget : 0
  const cursors = { ...(item.cursors || {}) }
  let sent = 0
  let failed = 0
  let allFull = true
  let aborted = false
  for (let i = 0; i < campaigns.length; i += 1) {
    if (loadStore().paused) {
      allFull = false
      break
    }
    const campaign = campaigns[i]
    const now = Date.now()
    const remaining = campaigns.length - i
    // Cada campaña recibe su parte del tiempo del ciclo para que todas
    // alcancen a salir antes de la próxima repetición.
    const share = deadlineAll ? (deadlineAll - now) / remaining : 0
    const deadline = deadlineAll ? Math.max(now + 10000, now + share) : 0
    const result = await broadcast(sock, campaign, {
      respectFull: true,
      ignoreCooldown: Boolean(item.ignoreCooldown),
      deadline,
      offset: Number(cursors[campaign.id] || 0)
    })
    sent += result.sent
    failed += result.failed
    if (!result.allFull) allFull = false
    if (!result.aborted) cursors[campaign.id] = result.timedOut ? result.nextOffset : 0
    item.cursors = cursors
    saveStore()
    if (result.aborted) {
      aborted = true
      // Lo que faltó se guarda para reintentarlo sin repetir lo ya enviado.
      return {
        nextAt,
        sent,
        failed,
        allFull,
        aborted,
        cursors,
        pendingIds: campaigns.slice(i).map((c) => c.id)
      }
    }
  }
  return { nextAt, sent, failed, allFull, aborted, cursors, pendingIds: [] }
}

const runDueForBot = async (sock) => {
  const st = loadStore()
  if (st.paused) return
  if (!sock?.user?.id) return
  if (batchRunning) return
  normalizeAllBatch()
  const legacyRemoved = removeLegacyRepeatsForJuntas()
  if (legacyRemoved) {
    audit('juntas.limpieza', `${legacyRemoved} programaciones viejas por campaña quitadas (juntas ya las envía)`, 'scheduler')
  }
  const now = Date.now()
  const seen = new Set()
  const due = listScheduled().filter((item) => item.status === 'pendiente' && item.executeAt <= now)
  for (const item of due) {
    if (item.batch === ALL_BATCH) {
      const campaigns = listCampaigns()
      if (!campaigns.length) {
        removeScheduled(item.id)
        continue
      }
      const repeat = Number(item.repeatMinutes || 0)
      const pending = Array.isArray(item.pendingIds) && item.pendingIds.length
        ? campaigns.filter((c) => item.pendingIds.includes(c.id))
        : campaigns
      batchRunning = true
      try {
        const cycle = await runJuntasCampaigns(sock, item, pending, repeat)
        if (cycle.allFull) {
          removeScheduled(item.id)
          audit('juntas.cancelada', 'Juntas canceladas: todos los grupos están llenos', 'scheduler')
          continue
        }
        if (cycle.aborted) {
          // Se cayó la conexión: no se pierde la vuelta, se reintenta en 2 min.
          item.status = 'pendiente'
          item.executeAt = Date.now() + 120000
          item.cursors = cycle.cursors
          item.pendingIds = cycle.pendingIds
          saveStore()
          audit(
            'juntas.reintento',
            `Corte de conexión con ${cycle.sent} envíos hechos; se reintenta en 2 min`,
            'scheduler'
          )
          continue
        }
        delete item.pendingIds
        if (repeat > 0) {
          item.status = 'pendiente'
          item.executeAt = cycle.nextAt
          saveStore()
        } else {
          item.status = 'enviada'
          saveStore()
        }
        if (cycle.sent > 0) {
          audit(
            'juntas',
            `${campaigns.length} campañas juntas enviadas (${cycle.sent} envíos)` +
              (repeat > 0 ? ` · próxima ${formatDate(cycle.nextAt)}` : ''),
            'scheduler'
          )
        }
        if (!(repeat > 0)) {
          removeScheduled(item.id)
          audit('juntas.enviada', `${item.id} ejecutada`, 'scheduler')
        }
      } finally {
        batchRunning = false
      }
      continue
    }
    if (seen.has(item.campaignId)) {
      if (item.repeatMinutes > 0) item.executeAt = Date.now() + item.repeatMinutes * 60000
      else item.status = 'enviada'
      saveStore()
      continue
    }
    seen.add(item.campaignId)
    const campaign = getCampaign(item.campaignId)
    if (!campaign) {
      removeScheduled(item.id)
      audit('programa.eliminada', `${item.id} eliminada: campaña no encontrada`, 'scheduler')
      continue
    }
    if (item.repeatMinutes > 0) {
      item.executeAt = Date.now() + item.repeatMinutes * 60000
    } else {
      item.status = 'enviada'
    }
    saveStore()
    const result = await broadcast(sock, campaign, {
      respectFull: true,
      ignoreCooldown: Boolean(item.ignoreCooldown)
    })
    if (result.allFull) {
      // Todos los grupos ya tienen 100 miembros: se cancela la programación.
      removeScheduled(item.id)
      audit(
        'programa.cancelada',
        `${item.id} cancelada: todos los grupos ya tienen ${fullMembers()} miembros`,
        'scheduler'
      )
      continue
    }
    if (result.sent > 0) {
      audit('campana.programada', `${campaign.id} enviada automáticamente (${result.sent} grupos)`, 'scheduler')
    }
    if (!(item.repeatMinutes > 0)) {
      removeScheduled(item.id)
      audit('programa.enviada', `${item.id} ejecutada`, 'scheduler')
    }
  }
}

const runAutoSpam = async (sock) => {
  // Subbots: salir de los grupos SCRIMS.
  await leaveScrimGroups(sock).catch((error) => console.error('[spam] scrims:', error.message))
  // Grupos spam de las comunidades donde está el bot.
  await joinCommunitySpamGroups(sock).catch((error) =>
    console.error('[spam] comunidad:', error.message)
  )
  // Fábrica de grupos: crear y llenar.
  await runSpamGroupFactory(sock).catch((error) => console.error('[spam] fábrica:', error.message))
}

const autoSpamRunning = new Set()
const runAutoSpamSafe = (sock) => {
  const key = sock?.__subbot ? String(sock.__subbot) : ''
  if (autoSpamRunning.has(key)) return
  autoSpamRunning.add(key)
  // Se desacopla del tick: el trabajo pesado (grupos) corre en segundo plano
  // y no retrasa el procesamiento de mensajes ni el envío de campañas.
  void (async () => {
    try {
      await runAutoSpam(sock)
    } catch (error) {
      console.error(`[spam] auto ${key || 'main'}:`, error.message)
    } finally {
      autoSpamRunning.delete(key)
    }
  })()
}

export const startSpamScheduler = () => {
  if (schedulerStarted) return
  schedulerStarted = true
  const timer = setInterval(async () => {
    if (tickRunning) return
    tickRunning = true
    try {
      const main = globalThis.__botcraft?.sock
      if (main?.user?.id) {
        await botContext.run('', () => runDueForBot(main)).catch((error) => {
          console.error('[spam] scheduler:', error.message)
        })
        // Auto-unir no se mete mientras hay una tanda de envíos en curso.
        if (!sending && !batchRunning) runAutoSpamSafe(main)
      }
      for (const [number, sock] of listSubSockets()) {
        try {
          await botContext.run(String(number), () => runDueForBot(sock))
          if (!sending && !batchRunning) runAutoSpamSafe(sock)
        } catch (error) {
          console.error(`[spam] scheduler subbot ${number}:`, error.message)
        }
      }
    } finally {
      tickRunning = false
    }
  }, 60000)
  if (typeof timer.unref === 'function') timer.unref()
}

/* ─────────────────── todas las campañas juntas ───────────────────── */

const ALL_BATCH = 'juntas'

const clearAllBatch = () => {
  const list = loadStore().scheduled
  let removed = 0
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i]?.batch === ALL_BATCH) {
      list.splice(i, 1)
      removed += 1
    }
  }
  if (removed) saveStore()
  return removed
}

/** Envía todas las campañas juntas ya mismo, ignorando el enfriamiento. */
const sendAllCampaignsInner = async (conn, minutes = 0) => {
  const st = loadStore()
  if (st.paused) return { ok: false, reason: 'pausado' }
  const campaigns = listCampaigns()
  if (!campaigns.length) return { ok: false, reason: 'sin-campanas' }
  if (!conn) return { ok: false, reason: 'sin-bot' }
  await prepareAllGroups(conn)
  const groups = eligibleGroups()
  if (!groups.length) return { ok: false, reason: 'sin-grupos' }
  clearAllBatch()
  const now = Date.now()
  // Una sola programación para todas: salen juntas en la misma tanda.
  upsertScheduled({
    id: shortId('r_'),
    campaignId: ALL_BATCH,
    executeAt: now,
    status: 'pendiente',
    createdAt: now,
    batch: ALL_BATCH,
    ignoreCooldown: true,
    ...(minutes > 0 ? { repeatMinutes: minutes } : {})
  })
  removeLegacyRepeatsForJuntas()
  // Dispara el envío ya mismo, sin esperar el ciclo del scheduler.
  void runDueForBot(conn).catch((error) => console.error('[spam] juntas:', error.message))
  audit(
    'juntas',
    minutes > 0
      ? `${campaigns.length} campañas juntas cada ${minutes} min`
      : `${campaigns.length} campañas juntas enviadas ya`
  )
  return { ok: true, campaigns: campaigns.length, groups: groups.length, minutes }
}

export const sendAllCampaigns = async (conn, minutes = 0) => {
  const key = conn?.__subbot ? String(conn.__subbot) : ''
  return botContext.run(key, () => sendAllCampaignsInner(conn, minutes))
}

export const stopAllCampaigns = async (conn) => {
  const key = conn?.__subbot ? String(conn.__subbot) : ''
  return botContext.run(key, () => {
    const removed = clearAllBatch()
    if (removed) audit('juntas.parar', `${removed} programaciones de juntas canceladas`)
    return removed
  })
}

/* ─────────────────────── comandos propios ───────────────────────── */

const normalizeName = (name = '') =>
  String(name)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

const loadCustom = () => {
  ensureDirs()
  try {
    const parsed = fs.readJsonSync(customFile())
    return parsed && parsed.commands ? parsed : { commands: {} }
  } catch {
    return { commands: {} }
  }
}

const saveCustom = (data) => {
  ensureDirs()
  const file = customFile()
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

const customList = () => Object.values(loadCustom().commands).sort((a, b) => b.updatedAt - a.updatedAt)

const customFind = (nameOrAlias = '') => {
  const commands = loadCustom().commands
  const key = normalizeName(nameOrAlias)
  if (commands[key]) return commands[key]
  return Object.values(commands).find((command) =>
    (command.aliases || []).some((alias) => normalizeName(alias) === key)
  )
}

const customAdd = ({ name, aliases = [], description, response, creator = 'owner' }) => {
  const data = loadCustom()
  const key = normalizeName(name)
  const existed = Boolean(data.commands[key])
  const now = Date.now()
  data.commands[key] = {
    name: key,
    aliases: aliases.map((alias) => String(alias).trim()).filter(Boolean),
    description: description || `Comando propio: ${key}`,
    response,
    createdAt: existed ? data.commands[key].createdAt : now,
    updatedAt: now,
    creator
  }
  saveCustom(data)
  return existed
}

const customRemove = (name) => {
  const data = loadCustom()
  const command = customFind(name)
  if (!command) return false
  delete data.commands[normalizeName(command.name)]
  saveCustom(data)
  return true
}

const renderCustom = (template = '', values = {}) =>
  String(template).replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match))

/* ───────────────────────────── denuncias ─────────────────────────── */

const loadReports = () => {
  ensureDirs()
  try {
    const parsed = fs.readJsonSync(reportsFile())
    return Array.isArray(parsed) ? parsed : Array.isArray(parsed?.reports) ? parsed.reports : []
  } catch {
    return []
  }
}

const saveReports = (items) => {
  ensureDirs()
  const file = reportsFile()
  const tmp = `${file}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(items, null, 2), 'utf8')
  fs.renameSync(tmp, file)
}

const listReports = () => loadReports().sort((a, b) => b.timestamp - a.timestamp)

const findDuplicateReport = (items, number, motive, reporterPhone) => {
  const normalized = String(motive).toLowerCase().replace(/\s+/g, ' ').trim()
  return items.find(
    (report) =>
      report.reporterPhone === reporterPhone &&
      report.number === number &&
      String(report.motive).toLowerCase().replace(/\s+/g, ' ').trim() === normalized &&
      Math.abs(Date.now() - report.timestamp) < 5 * 60 * 1000
  )
}

const ownerNumber = () => String(config.owners?.[0]?.number || '').replace(/\D/g, '')

const notifyOwner = async (sock, report) => {
  const target = ownerNumber()
  if (!target) return false
  const lines = [
    `🚨 NUEVO REPORTE #${report.id}`,
    `📅 ${formatDate(report.timestamp)}`,
    `📞 Número denunciado: ${report.number}`,
    `📝 Motivo: ${report.motive}`,
    `👤 Reportó: ${report.reporterPhone}`,
    report.evidencePath ? '📎 Evidencia adjunta' : '📎 Sin evidencia adjunta'
  ].join('\n')
  try {
    await sock.sendMessage(
      `${target}@s.whatsapp.net`,
      report.evidencePath ? { image: { url: report.evidencePath }, caption: lines } : { text: lines }
    )
    return true
  } catch {
    return false
  }
}

/* ───────────────────────────── menús ─────────────────────────────── */

const SPAM_COMMANDS = {
  unir: 'Unirse a un grupo con enlace o código',
  grupos: 'Listar grupos registrados (sincroniza los grupos del bot)',
  grupo: 'Administrar grupos: add · remove · info · verificar · seleccionar · autorizar · excluir',
  autorizar: 'Autorizar todos los grupos de una vez',
  msg: 'Crear anuncio de texto',
  imagen: 'Crear anuncio con imagen (responde a la imagen o adjúntala) — alias: img, foto',
  video: 'Crear anuncio con video',
  audio: 'Crear anuncio con audio',
  documento: 'Crear anuncio con documento',
  sticker: 'Crear anuncio con sticker',
  editar: 'Editar el texto de una campaña: editar <id> <texto>',
  previsualizar: 'Previsualizar una campaña: previsualizar <id|ultima>',
  guardar: 'Guardar o renombrar una campaña: guardar <id> <nombre>',
  boton: 'Agregar botón de enlace: boton <id> <texto> <https://url>',
  vista: 'Vista previa de enlaces: vista <id> <on|off>',
  campanas: 'Listar campañas guardadas',
  info: 'Ver ficha completa de una campaña: info <id|nombre>',
  borrar: 'Borrar una campaña: borrar <id|nombre>',
  duplicar: 'Copiar una campaña: duplicar <id|nombre> [nuevo nombre]',
  buscar: 'Buscar campañas por nombre o texto: buscar <texto>',
  prueba: 'Enviar una prueba a un solo grupo: prueba <id|nombre> [grupo]',
  historial: 'Ver los últimos envíos de campañas',
  limpiar: 'Borrar campañas ya enviadas y el historial de entregas',
  exportar: 'Exportar una campaña en JSON: exportar <id|nombre>',
  programar: 'Programar envío: programar <id> <cada 3m | +30m | AAAA-MM-DD HH:mm>',
  repetir: 'Enviar cada N minutos: repetir <id|todos> <3m>',
  programados: 'Ver campañas programadas',
  cancelar: 'Cancelar programación: cancelar <id|todos|1>',
  enviar: 'Enviar campaña a grupos autorizados: enviar <id|todos>',
  juntas: 'Enviar todas las campañas juntas: juntas [15m] (ignora el enfriamiento)',
  detener: 'Detener todos los envíos (solo dueño)',
  reanudar: 'Reanudar los envíos (solo dueño)',
  reintentar: 'Forzar reenvío sin esperar el enfriamiento: reintentar [id]',
  enviados: 'Ver cuántos mensajes envió el bot: enviados [id]',
  estado: 'Estado del sistema y ajustes actuales',
  ajustes: 'Cambiar ajustes: ajustes <retardoMs> <limiteDiario> <enfriamientoMs>',
  auditoria: 'Ver el registro de auditoría',
  reportar: 'Registrar una denuncia: reportar <numero> <motivo> (responde a una imagen para adjuntarla)',
  reportes: 'Ver denuncias guardadas (solo dueño)',
  agregar: 'Crear un comando propio: agregar <nombre> | <respuesta> (solo dueño)',
  'comandos-propios': 'Listar comandos propios',
  'quitar-comando': 'Borrar un comando propio (solo dueño)',
  code: 'Ver el código de vinculación de 8 dígitos y los pasos',
  ping: 'Latencia del bot',
  uptime: 'Tiempo encendido',
  id: 'Tu número, el chat actual y si eres dueño',
  version: 'Versión del bot y de Node',
  comandos: 'Contar los comandos disponibles',
  comando: 'Detalle de un comando: comando <nombre>'
}

const mainMenu = () => {
  const s = loadStore()
  const groups = listGroups()
  const authorized = groups.filter((group) => group.status === 'autorizado').length
  const campaigns = listCampaigns().length
  const scheduled = listScheduled().length
  return [
    `╭········「 ${config.botEmoji} ${config.spamName} 」········`,
    '┃ Gestión de anuncios y campañas',
    '┃ para grupos de WhatsApp',
    '╰········⬣',
    '',
    '╭········「 ♊ ESTADO 」········',
    `┃ 🐈‍⬛ Grupos: *${groups.length}* · autorizados: *${authorized}*`,
    `┃ 🖤 Campañas: *${campaigns}* · programadas: *${scheduled}*`,
    `┃ ${s.paused ? '🛑 Envíos: *DETENIDOS*' : '⚫ Envíos: *activos*'}`,
    `┃ 🌑 Retardo: *${s.settings.sendDelayMs} ms* · enfriamiento: *${Math.round(
      Number(s.settings.groupCooldownMs || 0) / 1000
    )} s*`,
    '╰········⬣',
    '',
    '╭········「 🖤 DESTINOS 」········',
    '┃ 🔩 .spam unir <enlace|código>',
    '┃ 🔩 .spam grupos',
    '┃ 🔩 .spam grupo <add|remove|info|verificar>',
    '┃ 🔩 .spam grupo <seleccionar|autorizar|excluir>',
    '┃ 🔩 .spam autorizar todos',
    '┃ 🔩 .spamgpunir on|off|autorizar',
    '┃ 🔩 .spamunirgp comunidad',
    '┃ 🔩 .spamgrupos — crea y llena grupos spam',
    '╰········⬣',
    '',
    '╭········「 🖤 ANUNCIOS 」········',
    '┃ 🔩 .spam msg <texto>',
    '┃ 🔩 .spam imagen <texto> (responde o adjunta)',
    '┃ 🔩 .spam video <texto>',
    '┃ 🔩 .spam audio',
    '┃ 🔩 .spam documento <texto>',
    '┃ 🔩 .spam sticker',
    '┃ 🔩 .spam editar <id> <texto>',
    '┃ 🔩 .spam previsualizar <id>',
    '┃ 🔩 .spam guardar <id> <nombre>',
    '┃ 🔩 .spam info <id|nombre> · .spam duplicar <id|nombre>',
    '┃ 🔩 .spam borrar <id|nombre> · .spam buscar <texto>',
    '┃ 🔩 .spam exportar <id|nombre>',
    '┃ 🔩 .spam boton <id> <texto> <url>',
    '┃ 🔩 .spam vista <id> <on|off>',
    '╰········⬣',
    '',
    '╭········「 ♟️ ENVÍO 」········',
    '┃ 🔩 .spam campanas',
    '┃ 🔩 .spam enviar <id|todos>',
    '┃ 🔩 .spam programar <id> <cada 3m|+30m|fecha>',
    '┃ 🔩 .spam repetir <id|todos> <3m>',
    '┃ 🔩 .spam programados',
    '┃ 🔩 .spam cancelar <id|todos|1>',
    '┃ 🔩 .spam detener / .spam reanudar',
    '┃ 🔩 .spam reintentar [id]',
    '┃ 🔩 .spam enviados [id]',
    '┃ 🔩 .spam prueba <id|nombre> [grupo]',
    '┃ 🔩 .spam historial · .spam limpiar',
    '┃ 🔩 .spam estado · .spam ajustes',
    '┃ 🔩 .spam auditoria',
    '╰········⬣',
    '',
    '╭········「 🌑 EXTRAS 」········',
    '┃ 🔩 .spam reportar <numero> <motivo>',
    '┃ 🔩 .spam reportes',
    '┃ 🔩 .spam agregar <nombre> | <respuesta>',
    '┃ 🔩 .spam comandos-propios',
    '┃ 🔩 .spam quitar-comando <nombre>',
    '┃ 🔩 .spam code · .spam ping · .spam id',
    '┃ 🔩 .spam version · .spam comandos',
    '╰········⬣',
    '',
    '_Solo dueño. Envía solo a grupos autorizados con `.spam grupo autorizar`._'
  ]
    .join('\n')
    .replace(/🔩/g, config.botEmoji)
}

const groupsMenu = () => {
  const groups = listGroups()
  if (!groups.length) {
    return '⚠️ No hay grupos registrados.\n\n▸ Usa `.spam grupos` para sincronizar o `.spam unir <enlace>`.'
  }
  const lines = groups.map((group, index) => {
    const status = group.status === 'autorizado' ? '🟢 autorizado' : group.status === 'excluido' ? '🔴 excluido' : '🟡 pendiente'
    return [
      `┃ ${index + 1}. *${group.name}*`,
      `┃    ${group.id}`,
      `┃    ${status}${group.selected ? ' · seleccionado' : ' · no seleccionado'}${
        group.onlyAdmins ? ' · 🔒 solo admins' : ''
      }`
    ].join('\n')
  })
  return [
    '╭········「 👥 GRUPOS 」········',
    ...lines,
    '╰········⬣',
    '',
    '▸ `.spam grupo autorizar <número|jid>` · `.spam grupo excluir <número|jid>`'
  ].join('\n')
}

const groupInfoMenu = (group) => {
  const status = group.status === 'autorizado' ? '🟢 autorizado' : group.status === 'excluido' ? '🔴 excluido' : '🟡 pendiente'
  return [
    '╭········「 👥 GRUPO 」········',
    `┃ Nombre: *${group.name}*`,
    `┃ JID: ${group.id}`,
    `┃ Estado: ${status}`,
    `┃ Seleccionado: ${group.selected ? 'sí' : 'no'}`,
    `┃ Participantes: ${group.participants ?? 'desconocido'}`,
    `┃ Enviados hoy: ${group.sendsToday ?? 0}`,
    `┃ Último envío: ${group.lastSentAt ? formatDate(group.lastSentAt) : 'nunca'}`,
    `┃ Registrado: ${formatDate(group.addedAt)}`,
    '╰········⬣'
  ].join('\n')
}

const campaignsMenu = () => {
  const campaigns = listCampaigns()
  if (!campaigns.length) return '⚠️ No hay campañas guardadas.\n\n▸ Crea una con `.spam msg <texto>` o `.spam imagen <texto>`.'
  const lines = campaigns.map(
    (campaign) =>
      `┃ \`${campaign.id}\` *${campaign.name}*\n┃    ${campaign.type} · ${campaign.status} · enviados: ${totalSentOf(campaign)}`
  )
  return ['╭········「 📨 CAMPAÑAS 」········', ...lines, '╰········⬣'].join('\n')
}

const previewMenu = (campaign, authorizedCount) => {
  const c = campaign.content
  const lines = [
    '╭········「 👁️ VISTA PREVIA 」········',
    `┃ Nombre: *${campaign.name}*`,
    `┃ ID: \`${campaign.id}\``,
    `┃ Tipo: ${campaign.type}`,
    `┃ Estado: ${campaign.status}`,
    `┃ Grupos autorizados: *${authorizedCount}*`
  ]
  if (c.mediaPath) lines.push('┃ Archivo: sí')
  if (c.button) lines.push(`┃ Botón: ${c.button.text} → ${c.button.url}`)
  if (c.linkPreview === false) lines.push('┃ Vista previa de enlaces: desactivada')
  const text = c.caption ?? c.text ?? ''
  lines.push('╰········⬣', '', '📝 *Texto:*', '┌────────────────────────────', ...text.split('\n').map((line) => `│ ${line}`), '└────────────────────────────')
  return lines.join('\n')
}

const scheduledMenu = () => {
  const items = listScheduled()
  if (!items.length) return '⚠️ No hay campañas programadas.'
  const lines = items.map((item, index) => {
    const campaign = getCampaign(item.campaignId)
    const name =
      item.batch === ALL_BATCH ? 'Todas las campañas (juntas)' : campaign?.name ?? item.campaignId
    const repeat = item.repeatMinutes ? ` · 🔁 cada ${item.repeatMinutes} min` : ''
    return `┃ ${index + 1}. [${item.id}] ${name}\n┃    ${formatDate(item.executeAt)} · ${item.status}${repeat}`
  })
  return ['╭········「 ⏰ PROGRAMADAS 」········', ...lines, '╰········⬣'].join('\n')
}

const codeInfo = async () => {
  let info = readPairingCode()
  const sock = globalThis.__botcraft?.sock
  const linked = Boolean(sock?.__linked || sock?.user?.id)
  const requestCode = globalThis.__botcraftRequestCode
  if ((!info.code || !info.fresh) && !linked && typeof requestCode === 'function') {
    try {
      const result = await requestCode()
      if (result?.code) info = { ...info, code: result.code, number: result.number || info.number, fresh: true }
    } catch {}
  }
  const number = info.number || config.pairing.number
  if (info.code && info.fresh) return codeBox(info.code, number)
  return codeMissing(number)
}

export { codeInfo }

/* ──────────────────────── manejo de comandos ─────────────────────── */

const reply = (m, text) => m.reply(text)

/** Texto corto + botones del panel de spam (con tarjeta de estado). */
const spamPanelText = () => {
  const s = loadStore()
  const groups = listGroups()
  const campaigns = listCampaigns().length
  const scheduled = listScheduled().length
  return [
    `🐦‍⬛♊ *${config.spamName}*`,
    '',
    `♊ Grupos: *${groups.length}* · seleccionados: *${eligibleGroups().length}*`,
    `🖤 Campañas: *${campaigns}* · programadas: *${scheduled}*`,
    s.paused ? '🛑 Envíos: *DETENIDOS*' : '⚫ Envíos: *activos*',
    '',
    'Toca un botón para continuar. Para ver todos los comandos: `.spam ayuda`'
  ].join('\n')
}

const spamPanelButtons = () => {
  const groups = eligibleGroups()
  const campaigns = listCampaigns()
  const buttons = [
    { text: '🖤 Enviar todos', id: 'spam enviar todos' },
    { text: '🌑 Campañas', id: 'spam campanas' },
    { text: '🐈‍⬛ Grupos', id: 'spam grupos' },
    { text: '♊ Estado', id: 'spam estado' },
    { text: '▶️ Reanudar', id: 'spam reanudar' },
    { text: '🛑 Detener', id: 'spam detener' }
  ]
  if (groups.length) {
    buttons.push({
      text: '♠️ Seleccionar grupo',
      title: 'Seleccionar grupo',
      sections: [
        {
          title: 'Grupos autorizados',
          rows: groups.slice(0, 10).map((group) => ({
            title: String(group.name || group.id).slice(0, 60),
            description: group.selected ? '🟢 seleccionado · toca para desmarcar' : '⚪ no seleccionado · toca para marcar',
            id: `spam grupo seleccionar ${group.id}`
          }))
        }
      ]
    })
  }
  if (campaigns.length) {
    buttons.push({
      text: '🖤 Seleccionar campaña',
      title: 'Seleccionar campaña',
      sections: [
        {
          title: 'Campañas guardadas',
          rows: campaigns.slice(0, 10).map((campaign) => ({
            title: String(campaign.name || campaign.id).slice(0, 60),
            description: `${campaign.type} · ${campaign.status} · enviados: ${totalSentOf(campaign)}`,
            id: `spam enviar ${campaign.id}`
          }))
        }
      ]
    })
  }
  return buttons
}

const spamPanel = async (m, conn) => {
  try {
    const sent = await sendCardButtons(conn, m.chat, {
      text: spamPanelText(),
      footer: `${config.botName} · ${config.spamName}`,
      buttons: spamPanelButtons()
    })
    if (sent) return sent
  } catch {
    /* cae al menú de texto */
  }
  return reply(m, mainMenu())
}

const afterFirst = (rest = '') => String(rest).trim().replace(/^\S+\s*/, '')

const mediaCommand = async (m, rest, requested) => {
  let media = null
  try {
    media = await storeMediaFromMessage(m)
  } catch (error) {
    return reply(m, `❌ No se pudo descargar el archivo: ${error.message}`)
  }
  if (!media) {
    return reply(
      m,
      `⚠️ Responde a un archivo multimedia con \`.spam ${requested} <texto>\` o adjúntalo junto al comando.`
    )
  }
  const text = String(rest || '').trim()
  const type = media.kind
  const content = { text, caption: text, mediaPath: media.mediaPath, fileName: media.fileName, mimetype: media.mimetype }
  const campaign = createCampaign(type, content, `${type} ${new Date().toLocaleDateString('es-MX')}`)
  await m.react('✅').catch(() => {})
  return reply(
    m,
    [
      '✅ Anuncio creado.',
      '',
      `🆔 ID: \`${campaign.id}\``,
      `📎 Tipo: ${type}`,
      `📝 Texto: ${text || '(sin texto)'}`,
      '',
      `▸ \`.spam guardar ${campaign.id} <nombre>\``,
      `▸ \`.spam previsualizar ${campaign.id}\``,
      `▸ \`.spam enviar ${campaign.id}\``
    ].join('\n')
  )
}

const handleSpamInner = async (m, { sub, rest, args, conn, prefix, isOwner }) => {
  const s = loadStore()
  const cmd = String(sub || '').toLowerCase()
  const arg = (index = 0) => args[index]
  const low = (index = 0) => String(args[index] || '').toLowerCase()

  if (!cmd || ['menu', 'start', '?'].includes(cmd)) {
    return spamPanel(m, conn)
  }

  if (['ayuda', 'help'].includes(cmd)) {
    return reply(m, mainMenu())
  }

  if (['code', 'codigo', 'código', 'pairing'].includes(cmd)) {
    return reply(m, await codeInfo())
  }

  /* ─────────── destinos ─────────── */
  if (cmd === 'unir') {
    const code = inviteCode(rest)
    if (!code) return reply(m, '⚠️ Código de invitación inválido.\n\n▸ Uso: `.spam unir <enlace|código>`')
    await m.react('⏳').catch(() => {})
    const result = await joinGroup(conn, code)
    await m.react(result.ok ? '✅' : '❌').catch(() => {})
    return reply(
      m,
      result.ok
        ? `✅ ${result.message}\n\nEstado: *pendiente* — autoriza con \`.spam grupo autorizar ${result.jid}\``
        : `❌ No se pudo unir: ${result.message}`
    )
  }

  if (['grupos', 'grupos-lista', 'gl'].includes(cmd)) {
    await m.react('⏳').catch(() => {})
    await syncGroupsFromWa(conn)
    return reply(m, groupsMenu())
  }

  if (cmd === 'grupo') {
    const action = low(0)
    const target = args.slice(1).join(' ').trim()
    if (action === 'add') {
      if (!target) return reply(m, '⚠️ Indica el JID o número.\n▸ Uso: `.spam grupo add <jid>`')
      const group = addGroup(target)
      return reply(m, `✅ Grupo registrado:\n\`${group.id}\`\n\nEstado: *${group.status}*`)
    }
    if (['remove', 'del'].includes(action)) {
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo. Mira la lista con `.spam grupos`.')
      return reply(m, removeGroup(group.id) ? `✅ Grupo eliminado: ${group.name}` : '❌ No se pudo eliminar.')
    }
    if (action === 'info') {
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo.')
      return reply(m, groupInfoMenu(group))
    }
    if (action === 'verificar') {
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo.')
      await m.react('⏳').catch(() => {})
      const result = await verifyGroup(conn, group.id)
      await m.react(result.member ? '✅' : '❌').catch(() => {})
      return reply(m, `${result.member ? '✅' : '❌'} ${result.info}\n\nEl bot ${result.member ? 'SÍ está' : 'NO está'} en el grupo.`)
    }
    if (['seleccionar', 'sel'].includes(action)) {
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo.')
      const updated = toggleGroupSelect(group.id)
      return reply(m, `✅ ${updated?.name}: ${updated?.selected ? '🟢 seleccionado' : '⚪ deseleccionado'}`)
    }
    if (['autorizar', 'auth'].includes(action)) {
      const lowerTarget = target.toLowerCase()
      if (['todos', 'todo', 'all', '*'].includes(lowerTarget)) {
        const count = authorizeAllGroups()
        return reply(m, `✅ *${count} grupos autorizados*.\n\nYa puedes enviar con \`.spam enviar todos\`.`)
      }
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo.')
      const updated = setGroupStatus(group.id, 'autorizado')
      return reply(m, `✅ Grupo *autorizado*: ${updated?.name}\n\nAhora puede recibir campañas. Usa \`.spam grupo excluir\` para revocar.`)
    }
    if (['excluir', 'revoke'].includes(action)) {
      const group = resolveGroup(target)
      if (!group) return reply(m, '❌ No encontré ese grupo.')
      setGroupStatus(group.id, 'excluido')
      return reply(m, `✅ Grupo *excluido*: ${group.name}\n\nYa no recibirá campañas.`)
    }
    return reply(
      m,
      [
        '⚠️ Subcomando desconocido.',
        '',
        'Disponibles:',
        '▸ `.spam grupo add <jid>`',
        '▸ `.spam grupo remove <número|jid>`',
        '▸ `.spam grupo info <número|jid>`',
        '▸ `.spam grupo verificar <número|jid>`',
        '▸ `.spam grupo seleccionar <número|jid>`',
        '▸ `.spam grupo autorizar <número|jid|todos>`',
        '▸ `.spam grupo excluir <número|jid>`'
      ].join('\n')
    )
  }

  if (['autorizar', 'autorizartodos', 'authall'].includes(cmd)) {
    const target = args.join(' ').trim()
    const group = target && !['todos', 'todo', 'all', '*'].includes(target.toLowerCase()) ? resolveGroup(target) : null
    if (group) {
      setGroupStatus(group.id, 'autorizado')
      return reply(m, `✅ Grupo *autorizado*: ${group.name}`)
    }
    const count = authorizeAllGroups()
    return reply(
      m,
      `✅ *${count} grupos autorizados*.\n\nEnvía con \`.spam enviar todos\`\nO repite cada 3 min: \`.spam repetir todos 3m\``
    )
  }

  /* ─────────── anuncios ─────────── */
  if (['msg', 'mensaje', 'texto'].includes(cmd)) {
    const text = String(rest || '').trim()
    if (!text) return reply(m, '⚠️ Escribe el texto: `.spam msg <texto>`')
    const campaign = createCampaign('texto', { text }, `Texto ${new Date().toLocaleDateString('es-MX')}`)
    await m.react('✅').catch(() => {})
    return reply(
      m,
      [
        '✅ Anuncio de texto creado.',
        '',
        `🆔 ID: \`${campaign.id}\``,
        '📝 Contenido:',
        '┌────────────────────────────',
        ...text.split('\n').map((line) => `│ ${line}`),
        '└────────────────────────────',
        '',
        `▸ \`.spam guardar ${campaign.id} <nombre>\``,
        `▸ \`.spam previsualizar ${campaign.id}\``,
        `▸ \`.spam enviar ${campaign.id}\``
      ].join('\n')
    )
  }

  if (['imagen', 'img', 'foto', 'video', 'audio', 'documento', 'sticker'].includes(cmd)) {
    return mediaCommand(m, rest, cmd)
  }

  if (['editar', 'edit'].includes(cmd)) {
    const id = arg(0)
    const text = afterFirst(rest)
    if (!id || !text) return reply(m, '⚠️ Uso: `.spam editar <id> <nuevo texto>`')
    const campaign = editCampaign(id, text)
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${id}\`.`)
    return reply(m, `✅ Campaña \`${campaign.id}\` actualizada.\n\n📝 Nuevo texto:\n${text}`)
  }

  if (['previsualizar', 'preview', 'ver'].includes(cmd)) {
    const campaign = getCampaign(arg(0)) || (['ultima', 'última'].includes(low(0)) ? latestCampaign() : undefined)
    if (!campaign) return reply(m, '❌ No encontré la campaña.')
    return reply(m, previewMenu(campaign, eligibleGroups().length))
  }

  if (['guardar', 'save'].includes(cmd)) {
    const id = arg(0)
    const name = afterFirst(rest)
    if (!id || !name) return reply(m, '⚠️ Uso: `.spam guardar <id> <nombre>`')
    const campaign = saveCampaign(id, name)
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${id}\`.`)
    return reply(m, `✅ Campaña guardada como *${campaign.name}*`)
  }

  if (['boton', 'botoncta', 'cta'].includes(cmd)) {
    const campaign = getCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    if (campaign.type !== 'texto') return reply(m, '⚠️ Los botones solo aplican a campañas de texto.')
    const body = afterFirst(rest)
    const urlMatch = body.match(/(\S+)\s*$/)
    const url = urlMatch ? urlMatch[1] : ''
    const label = body.slice(0, Math.max(0, body.length - url.length)).trim()
    if (!/^https?:\/\//.test(url) || !label) {
      return reply(m, `⚠️ Uso: \`.spam boton ${campaign.id} Ver oferta https://ejemplo.com\``)
    }
    campaign.content.button = { text: label, url }
    campaign.updatedAt = Date.now()
    saveStore()
    audit('campana.boton', `${campaign.id} -> ${label}`)
    return reply(m, `✅ Botón agregado a \`${campaign.id}\`: *${label}* → ${url}`)
  }

  if (['vista', 'previewlink', 'linkpreview'].includes(cmd)) {
    const campaign = getCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const mode = low(1)
    if (!['on', 'off', 'si', 'sí', 'no'].includes(mode)) return reply(m, '⚠️ Usa `on` u `off`.')
    campaign.content.linkPreview = ['on', 'si', 'sí'].includes(mode)
    campaign.updatedAt = Date.now()
    saveStore()
    return reply(m, `✅ Vista previa de enlaces: *${campaign.content.linkPreview ? 'activada' : 'desactivada'}*`)
  }

  /* ─────────── campañas y envíos ─────────── */
  if (['campanas', 'campañas', 'campaigns'].includes(cmd)) {
    return reply(m, campaignsMenu())
  }

  if (['info', 'ficha', 'detalle-campana'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const d = deliveryStats(campaign.id)
    const c = campaign.content
    const text = c.caption ?? c.text ?? ''
    return reply(
      m,
      [
        '╭········「 📇 CAMPAÑA 」········',
        `┃ Nombre: *${campaign.name}*`,
        `┃ ID: \`${campaign.id}\``,
        `┃ Tipo: ${campaign.type} · estado: ${campaign.status}`,
        `┃ Archivo: ${c.mediaPath ? 'sí' : 'no'}`,
        `┃ Botón: ${c.button ? `${c.button.text} → ${c.button.url}` : 'no'}`,
        `┃ Enlaces: ${c.linkPreview === false ? 'sin vista previa' : 'con vista previa'}`,
        `┃ 📨 Total enviado: *${totalSentOf(campaign)}*`,
        `┃ 👥 Grupos alcanzados: ${d.groups}`,
        `┃ 🕒 Último envío: ${campaign.sentAt ? formatDate(campaign.sentAt) : 'nunca'}`,
        `┃ 📅 Creada: ${formatDate(campaign.createdAt)}`,
        '╰········⬣',
        '',
        `📝 Texto: ${text ? text.slice(0, 300) : '(vacío)'}`
      ].join('\n')
    )
  }

  if (['borrar', 'eliminar', 'delete'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    deleteCampaign(campaign.id)
    await m.react('🗑️').catch(() => {})
    return reply(m, `🗑️ Campaña *${campaign.name}* borrada.`)
  }

  if (['duplicar', 'clonar', 'copy'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const newName = afterFirst(rest).trim()
    const copy = duplicateCampaign(campaign.id, newName || undefined)
    await m.react('📑').catch(() => {})
    return reply(m, `📑 Campaña copiada como *${copy.name}*.\n\n🆔 ID: \`${copy.id}\``)
  }

  if (['buscar', 'search', 'encontrar'].includes(cmd)) {
    const query = String(rest || '').trim()
    if (!query) return reply(m, '⚠️ Uso: `.spam buscar <texto>`')
    const found = searchCampaigns(query)
    if (!found.length) return reply(m, `⚠️ No encontré campañas con \`${query}\`.`)
    return reply(
      m,
      [
        '╭········「 🔎 RESULTADOS 」········',
        ...found.slice(0, 15).map((c) => `┃ \`${c.id}\` *${c.name}* · ${c.type} · ${c.status}`),
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['prueba', 'test', 'probar'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const groupQuery = afterFirst(rest).trim()
    const group = groupQuery ? resolveGroup(groupQuery) : eligibleGroups()[0]
    if (!group) {
      return reply(
        m,
        groupQuery
          ? `❌ No encontré el grupo \`${groupQuery}\`. Mira la lista con \`.spam grupos\`. `
          : '⚠️ No hay grupos autorizados para la prueba.'
      )
    }
    await m.react('⏳').catch(() => {})
    try {
      await sendTest(conn, campaign, group)
      await m.react('✅').catch(() => {})
      return reply(m, `✅ Prueba de *${campaign.name}* enviada a *${group.name}*.`)
    } catch (error) {
      await m.react('❌').catch(() => {})
      return reply(m, `❌ No se pudo enviar la prueba: ${error.message}`)
    }
  }

  if (['historial', 'history', 'registro'].includes(cmd)) {
    const entries = loadStore()
      .audit.filter((entry) => entry.action.startsWith('campana.') || entry.action === 'programa.enviada')
      .slice(0, 15)
    if (!entries.length) return reply(m, 'ℹ️ No hay envíos registrados todavía.')
    return reply(
      m,
      [
        '╭········「 🕘 HISTORIAL 」········',
        ...entries.map((entry) => `┃ ${formatDate(entry.timestamp)} · *${entry.action}*\n┃    ${entry.detail}`),
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['limpiar', 'clean'].includes(cmd)) {
    const result = clearSentCampaigns()
    return reply(
      m,
      `🧹 Limpieza lista.\n\n▸ Campañas enviadas borradas: *${result.campaigns}*\n▸ Programaciones viejas quitadas: *${result.scheduled}*\n▸ Historial de entregas: reiniciado`
    )
  }

  if (['exportar', 'export', 'json'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const data = { ...campaign, content: { ...campaign.content, mediaPath: undefined } }
    return reply(m, `📦 Campaña \`${campaign.id}\` en JSON:\n\n\`\`\`${JSON.stringify(data)}\`\`\``)
  }

  if (cmd === 'programar' || cmd === 'schedule') {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const raw = afterFirst(rest)
    const every = raw.match(/^cada\s+(\d+)\s*(?:m|min|minutos?)?$/i)
    const repeatMinutes = every ? Number(every[1]) : undefined
    const executeAt = every ? Date.now() : parseSchedule(raw)
    if (!executeAt) {
      return reply(
        m,
        [
          '⚠️ Formato de fecha inválido.',
          '',
          '▸ Repetir: `cada 3m`, `cada 5 min`',
          '▸ Relativo: `+30m`, `+2h`, `+1d`',
          '▸ Absoluto: `2026-12-25 18:30`',
          '▸ Latam: `25/12/2026 18:30`'
        ].join('\n')
      )
    }
    if (!every && executeAt <= Date.now()) return reply(m, '⚠️ La fecha debe ser futura.')
    const item = {
      id: shortId(repeatMinutes ? 'r_' : 'p_'),
      campaignId: campaign.id,
      executeAt,
      status: 'pendiente',
      createdAt: Date.now(),
      ...(repeatMinutes ? { repeatMinutes } : {})
    }
    upsertScheduled(item)
    audit('programar', `${campaign.id} -> ${formatDate(executeAt)}`)
    await m.react('⏰').catch(() => {})
    return reply(
      m,
      [
        `✅ Campaña *${campaign.name}* programada.`,
        '',
        `🆔 Programación: \`${item.id}\``,
        `📅 Fecha: ${formatDate(executeAt)}`,
        ...(repeatMinutes ? [`🔁 Repetición: cada ${repeatMinutes} min`] : []),
        '',
        `▸ \`.spam programados\` · \`.spam cancelar ${item.id}\``
      ].join('\n')
    )
  }

  if (['repetir', 'cada', 'loop', 'automatico', 'automático', 'ciclo'].includes(cmd)) {
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    const minutes = parseMinutes(arg(1))
    if (!minutes || minutes < 1) {
      return reply(m, `⚠️ Indica los minutos, por ejemplo: \`.spam repetir ${campaign.id} 3m\``)
    }
    const item = {
      id: shortId('r_'),
      campaignId: campaign.id,
      executeAt: Date.now(),
      status: 'pendiente',
      createdAt: Date.now(),
      repeatMinutes: minutes
    }
    upsertScheduled(item)
    audit('repetir', `${campaign.id} cada ${minutes} min`)
    await m.react('🔁').catch(() => {})
    return reply(
      m,
      [
        `✅ *${campaign.name}* se enviará cada *${minutes} minutos*.`,
        '',
        `🆔 ID: \`${item.id}\``,
        '📅 Primer envío: en el próximo ciclo (hasta 20 s)',
        '',
        `▸ \`.spam programados\` · \`.spam cancelar ${item.id}\``
      ].join('\n')
    )
  }

  if (['programados', 'scheduled'].includes(cmd)) {
    return reply(m, scheduledMenu())
  }

  if (['cancelar', 'uncancel', 'desprogramar'].includes(cmd)) {
    const key = arg(0)
    if (!key) return reply(m, '⚠️ Uso: `.spam cancelar <id|todos|1>`')
    const list = listScheduled()
    if (!list.length) return reply(m, '⚠️ No hay programaciones para cancelar.')
    const lower = key.toLowerCase()
    if (['todos', 'todo', 'all', '*'].includes(lower)) {
      for (const item of list) removeScheduled(item.id)
      audit('cancelar', `${list.length} programaciones canceladas`)
      return reply(m, `✅ ${list.length} programación(es) cancelada(s).`)
    }
    const asIndex = /^\d+$/.test(key) ? Number(key) : undefined
    const item =
      asIndex && asIndex > 0
        ? list[asIndex - 1]
        : list.find((s) => s.id.toLowerCase() === lower || s.campaignId.toLowerCase() === lower)
    if (!item) return reply(m, `❌ No encontré esa programación.\n\n${scheduledMenu()}`)
    removeScheduled(item.id)
    audit('cancelar', `Programación ${item.id} cancelada`)
    return reply(m, `✅ Programación \`${item.id}\` cancelada y borrada de la lista.`)
  }

  if (['enviar', 'send'].includes(cmd)) {
    if (loadStore().paused) {
      return reply(m, '🛑 Los envíos están detenidos. Usa `.spam reanudar` primero.')
    }
    const campaign = resolveCampaign(arg(0))
    if (!campaign) return reply(m, `❌ No encontré la campaña \`${arg(0) || ''}\`.`)
    // Antes de enviar se autorizan todos los grupos del bot.
    await prepareAllGroups(conn)
    const authorized = eligibleGroups()
    if (!authorized.length) {
      return reply(
        m,
        [
          '⚠️ No hay grupos autorizados.',
          '',
          'Registra o sincroniza grupos con `.spam grupos` y autoriza con:',
          '`.spam grupo autorizar <número|jid>` o `.spam autorizar todos`',
          '',
          '🔐 Este sistema solo envía a grupos autorizados.'
        ].join('\n')
      )
    }
    await m.react('⏳').catch(() => {})
    await reply(m, `📨 Enviando *${campaign.name}* a ${authorized.length} grupos autorizados…`)
    const result = await broadcast(conn, campaign)
    await m.react(result.sent > 0 ? '✅' : '⚠️').catch(() => {})
    const lines = [
      '📊 *Resultado del envío*',
      '',
      `✅ Enviados: *${result.sent}*`,
      `❌ Fallidos: *${result.failed}*`,
      `⚪ Omitidos: *${result.skipped.length}*`
    ]
    if (result.sentGroups.length) {
      lines.push('', '👥 Grupos alcanzados:', ...result.sentGroups.map((group, index) => `${index + 1}. ${group.name}`))
    }
    if (result.skipped.length) {
      lines.push('', 'Omitidos:', ...result.skipped.slice(0, 10).map((line) => `▸ ${line}`))
    }
    return reply(m, lines.join('\n'))
  }

  if (['juntas', 'todas'].includes(cmd)) {
    if (loadStore().paused) {
      return reply(m, '🛑 Los envíos están detenidos. Usa `.spam reanudar` primero.')
    }
    const raw = String(arg(0) || '').trim()
    const minutes = raw ? parseMinutes(raw.replace(/^cada\s+/i, '')) : 0
    if (raw && !minutes) {
      return reply(m, '⚠️ Uso: `.spam juntas [15m]`\n\nEjemplo: `.spam juntas 15m`')
    }
    const result = await sendAllCampaignsInner(conn, minutes || 0)
    if (!result.ok) {
      if (result.reason === 'pausado') return reply(m, '🛑 Los envíos están detenidos. Usa `.spam reanudar` primero.')
      if (result.reason === 'sin-campanas') return reply(m, '⚠️ No hay campañas guardadas todavía.')
      if (result.reason === 'sin-grupos') return reply(m, '⚠️ No hay grupos autorizados.')
      return reply(m, '⚠️ No hay conexión con WhatsApp.')
    }
    return reply(
      m,
      [
        `✅ Enviando *${result.campaigns}* campañas juntas a *${result.groups}* grupos.`,
        ...(result.minutes ? [`🔁 Se repetirá cada *${result.minutes}* min.`] : []),
        '⚡ Sin esperar el enfriamiento.',
        '',
        '▸ `.spamjuntas parar` para detenerlo.'
      ].join('\n')
    )
  }

  if (['detener', 'parar', 'pausa', 'stop', 'pause', 'apagar'].includes(cmd)) {
    loadStore().paused = true
    saveStore()
    audit('envios.detener', 'Envíos detenidos por el dueño', 'owner')
    return reply(m, '🛑 Envíos *DETENIDOS*. No se enviará nada hasta escribir `.spam reanudar`.')
  }

  if (['reanudar', 'continuar', 'resume', 'activar'].includes(cmd)) {
    loadStore().paused = false
    saveStore()
    audit('envios.reanudar', 'Envíos reanudados por el dueño', 'owner')
    return reply(m, '✅ Envíos *REANUDADOS*. Las programaciones pendientes se retoman.')
  }

  if (['reintentar', 'retry'].includes(cmd)) {
    const st = loadStore()
    const campaign = arg(0) ? resolveCampaign(arg(0)) : undefined
    let count = 0
    for (const key of Object.keys(st.deliveries)) {
      if (!campaign || key.startsWith(`${campaign.id}:`)) {
        delete st.deliveries[key]
        count += 1
      }
    }
    saveStore()
    return reply(m, `✅ Historial de envíos borrado (${count} registros). Ya puedes reenviar sin esperar el enfriamiento.`)
  }

  if (['enviados', 'envios', 'envíos', 'contar', 'stats', 'mensajes', 'cuantos', 'cuántos'].includes(cmd)) {
    const all = listCampaigns()
    if (!all.length) return reply(m, '⚠️ No hay campañas guardadas todavía.')
    const key = low(0)
    const campaign = key ? getCampaign(key) : undefined
    if (key && !campaign) return reply(m, `❌ No encontré la campaña \`${arg(0)}\`.`)
    if (campaign) {
      const d = deliveryStats(campaign.id)
      const total = totalSentOf(campaign)
      const last = campaign.sentCount ?? total
      const lastDate = campaign.sentAt ?? d.lastAt
      return reply(
        m,
        [
          '╭········「 📊 MENSAJES ENVIADOS 」········',
          `┃ Campaña: ${campaign.name}`,
          `┃ ID: \`${campaign.id}\``,
          `┃ 📨 Total enviado: *${total}* mensajes`,
          `┃ 🔁 Último envío: ${last} mensajes`,
          `┃ 👥 Grupos alcanzados: ${d.groups}`,
          `┃ 📅 Hoy: ${d.today} mensajes`,
          `┃ 🕒 Última vez: ${lastDate ? formatDate(lastDate) : 'nunca'}`,
          '╰········⬣'
        ].join('\n')
      )
    }
    const rows = all.map((c) => `▸ \`${c.id}\` ${c.name}: *${totalSentOf(c)}*`)
    const total = all.reduce((sum, c) => sum + totalSentOf(c), 0)
    const reached = new Set(Object.keys(loadStore().deliveries).map((k) => k.slice(k.indexOf(':') + 1))).size
    return reply(
      m,
      [
        '╭········「 📊 TOTAL DE ENVÍOS 」········',
        `┃ 📨 Mensajes enviados: *${total}*`,
        `┃ 🗂️ Campañas: ${all.length}`,
        `┃ 👥 Grupos alcanzados: ${reached}`,
        '╰········⬣',
        '',
        ...rows,
        '',
        '▸ `.spam enviados <id>` para el detalle'
      ].join('\n')
    )
  }

  if (['estado', 'status'].includes(cmd)) {
    const settings = s.settings
    return reply(
      m,
      [
        '╭········「 ⚙️ ESTADO 」········',
        `┃ ${s.paused ? '🛑 Envíos: *DETENIDOS*' : '🟢 Envíos: *activos*'}`,
        `┃ 👥 Grupos: ${listGroups().length} (autorizados: ${eligibleGroups().length})`,
        `┃ 📨 Campañas: ${listCampaigns().length}`,
        `┃ ⏰ Programadas: ${listScheduled().length}`,
        `┃ ⏱️ Retardo entre envíos: ${settings.sendDelayMs} ms`,
        `┃ 🔁 Enfriamiento por grupo: ${settings.groupCooldownMs} ms`,
        `┃ 📈 Límite diario por grupo: ${settings.maxSendsPerGroupDay || 'sin límite'}`,
        `┃ 🎯 Grupos por campaña: ${settings.maxGroupsPerCampaign || 'sin límite'}`,
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['ajustes', 'config'].includes(cmd)) {
    const settings = s.settings
    const delay = Number(arg(0))
    const daily = Number(arg(1))
    const cooldown = Number(arg(2))
    const changed = []
    if (arg(0) !== undefined && Number.isFinite(delay) && delay >= 0) {
      settings.sendDelayMs = delay
      changed.push(`retardo: ${delay} ms`)
    }
    if (arg(1) !== undefined && Number.isFinite(daily) && daily >= 0) {
      settings.maxSendsPerGroupDay = daily
      changed.push(`límite diario: ${daily || 'sin límite'}`)
    }
    if (arg(2) !== undefined && Number.isFinite(cooldown) && cooldown >= 0) {
      settings.groupCooldownMs = cooldown
      changed.push(`enfriamiento: ${cooldown} ms`)
    }
    if (changed.length) {
      saveStore()
      audit('ajustes', changed.join(', '))
    }
    return reply(
      m,
      [
        changed.length ? `✅ Ajustes guardados: ${changed.join(' · ')}` : 'ℹ️ Ajustes actuales:',
        '',
        `▸ Retardo entre envíos: *${settings.sendDelayMs} ms*`,
        `▸ Límite diario por grupo: *${settings.maxSendsPerGroupDay || 'sin límite'}*`,
        `▸ Enfriamiento por grupo: *${settings.groupCooldownMs} ms*`,
        '',
        'Uso: `.spam ajustes <retardoMs> <limiteDiario> <enfriamientoMs>`',
        'Ejemplo: `.spam ajustes 1500 0 120000`'
      ].join('\n')
    )
  }

  if (['auditoria', 'auditoría'].includes(cmd)) {
    const entries = loadStore().audit.slice(0, 15)
    if (!entries.length) return reply(m, 'ℹ️ Sin registros de auditoría.')
    return reply(
      m,
      [
        '╭········「 🧾 AUDITORÍA 」········',
        ...entries.map(
          (entry) => `┃ ${formatDate(entry.timestamp)} · *${entry.action}*\n┃    ${entry.detail}`
        ),
        '╰········⬣'
      ].join('\n')
    )
  }

  /* ─────────── denuncias ─────────── */
  if (['reportar', 'denunciar', 'report'].includes(cmd)) {
    const number = digitsOf(arg(0))
    const motive = String(rest || '').trim().replace(/^\S+/, '').trim()
    if (number.length < 8 || !motive) {
      return reply(
        m,
        '⚠️ Uso: `.spam reportar <número con código de país> <motivo>`\nPuedes responder a una imagen para adjuntarla.'
      )
    }
    const reporterPhone = m.senderNumber || digitsOf(m.sender)
    const items = loadReports()
    const duplicate = findDuplicateReport(items, number, motive, reporterPhone)
    if (duplicate) {
      return reply(m, `ℹ️ Esa denuncia ya fue registrada hace ${timeAgo(duplicate.timestamp)} (${duplicate.id}).`)
    }
    let evidencePath
    try {
      if (m.quoted && m.quoted.isMedia) {
        ensureDirs()
        const buffer = await m.quoted.download()
        const srcType = m.quoted.mtype
        const payload = m.quoted.message?.[srcType]
        const ext = path.extname(payload?.fileName || '') || extForMime(payload?.mimetype)
        evidencePath = path.join(evidenceDir(), `${shortId('ev_')}${ext}`)
        await fs.writeFile(evidencePath, buffer)
      }
    } catch {
      evidencePath = undefined
    }
    const now = Date.now()
    const report = {
      id: shortId('rep_'),
      number,
      motive,
      reporter: m.sender,
      reporterPhone,
      timestamp: now,
      dateTime: new Date(now).toISOString(),
      ...(evidencePath ? { evidencePath } : {})
    }
    items.unshift(report)
    saveReports(items)
    await notifyOwner(conn, report)
    return reply(m, `✅ Denuncia registrada (#${report.id}). El dueño recibió el aviso.`)
  }

  if (['reportes', 'denuncias'].includes(cmd)) {
    const key = arg(0)
    let items = listReports()
    if (key) {
      const lower = key.toLowerCase()
      items = items.filter((r) => r.id.toLowerCase() === lower || r.number.includes(digitsOf(key)))
    }
    if (!items.length) return reply(m, 'ℹ️ No hay denuncias guardadas.')
    return reply(
      m,
      [
        '╭········「 🚨 DENUNCIAS 」········',
        ...items.slice(0, 10).map(
          (r) =>
            `┃ #${r.id} · ${r.number}\n┃    ${formatDate(r.timestamp)} · reportó: ${r.reporterPhone}\n┃    ${r.motive}${
              r.evidencePath ? ' · 📎 con evidencia' : ''
            }`
        ),
        '╰········⬣'
      ].join('\n')
    )
  }

  /* ─────────── comandos propios ─────────── */
  if (['agregar', 'add', 'crear-comando', 'nuevo-comando'].includes(cmd)) {
    const body = String(rest || '').trim()
    const parts = body.split('|')
    const name = (parts[0] || '').trim()
    const response = parts.slice(1).join('|').trim().replace(/\\n/g, '\n')
    if (!name || !response) {
      return reply(
        m,
        [
          '⚠️ Uso: `.spam agregar <nombre> | <respuesta>`',
          '',
          'Ejemplo:',
          '`.spam agregar hola | Hola, ¿cómo estás? 👋`',
          '',
          'Variables: {nombre} {numero} {grupo} {texto} {hora} {fecha}',
          'Usa \\n para un salto de línea.'
        ].join('\n')
      )
    }
    const existed = customAdd({ name, response, creator: m.senderNumber || m.sender })
    await m.react('✅').catch(() => {})
    return reply(m, `✅ Comando propio *${name}* ${existed ? 'actualizado' : 'creado'}.\n\n▸ Úsalo con: \`.spam ${name}\``)
  }

  if (['comandos-propios', 'mis-comandos', 'custom', 'propios'].includes(cmd)) {
    const commands = customList()
    if (!commands.length) return reply(m, 'ℹ️ No tienes comandos propios todavía.\n\n▸ Crea uno con `.spam agregar <nombre> | <respuesta>`')
    const p = prefix || '.'
    return reply(
      m,
      [
        '╭········「 🧩 COMANDOS PROPIOS 」········',
        ...commands.map((command) => `┃ ${p}spam ${command.name} — ${command.description}`),
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['quitar-comando', 'borrar-comando', 'del-comando'].includes(cmd)) {
    const name = arg(0)
    if (!name) return reply(m, '⚠️ Uso: `.spam quitar-comando <nombre>`')
    const removed = customRemove(name)
    return reply(m, removed ? `✅ Comando *${name}* borrado.` : `❌ No encontré el comando \`${name}\`.`)
  }

  /* ─────────── utilidades ─────────── */
  if (['ping', 'latencia', 'pong'].includes(cmd)) {
    const started = Date.now()
    await reply(m, '🏓 Pong!')
    return
  }

  if (['uptime', 'activo', 'encendido'].includes(cmd)) {
    const seconds = Math.floor(process.uptime())
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor((seconds % 86400) / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return reply(m, `⏱️ Encendido desde hace ${days}d ${hours}h ${minutes}m ${secs}s`)
  }

  if (['id', 'miid', 'numero', 'número', 'quien', 'quién'].includes(cmd)) {
    const number = m.senderNumber || digitsOf(m.sender)
    return reply(
      m,
      [
        '╭········「 🪪 ID 」········',
        `┃ Tu número: ${number || 'desconocido'}`,
        `┃ Chat actual: ${m.chat}`,
        `┃ Dueño del bot: ${isOwner ? 'sí' : 'no'}`,
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['version', 'ver', 'acerca'].includes(cmd)) {
    return reply(
      m,
      [
        '╭········「 ℹ️ VERSIÓN 」········',
        `┃ ${config.botName} v${config.version}`,
        `┃ Módulo: ${config.spamName}`,
        `┃ Node: ${process.version}`,
        '╰········⬣'
      ].join('\n')
    )
  }

  if (['comandos', 'total', 'cuantos-comandos', 'cuántos-comandos'].includes(cmd)) {
    const names = Object.keys(SPAM_COMMANDS)
    return reply(
      m,
      [`🧰 Comandos de ${config.spamName}: *${names.length}*`, '', names.map((name) => `▸ .spam ${name}`).join('\n')].join('\n')
    )
  }

  if (['comando', 'cmd', 'detalle'].includes(cmd)) {
    const name = low(0)
    if (!name) return reply(m, '⚠️ Uso: `.spam comando <nombre>`')
    const description = SPAM_COMMANDS[name]
    if (!description) return reply(m, `❌ No encontré el comando \`${name}\`.`)
    return reply(m, `▸ \`.spam ${name}\`\n\n${description}`)
  }

  /* ─────────── comandos propios como subcomando ─────────── */
  const custom = customFind(cmd)
  if (custom) {
    const now = new Date()
    const text = renderCustom(custom.response, {
      nombre: m.pushName || digitsOf(m.sender) || 'amigo',
      numero: digitsOf(m.sender),
      grupo: m.chat,
      texto: rest || '',
      hora: now.toLocaleTimeString('es-MX'),
      fecha: now.toLocaleDateString('es-MX')
    })
    return reply(m, text)
  }

  return reply(m, `❌ Comando desconocido: *${cmd}*\n\n▸ Escribe \`.spam\` o \`.spam ayuda\` para ver el menú.`)
}

export const handleSpam = async (m, ctx) => {
  // El subbot usa sus propios grupos y campañas; el principal los suyos.
  const key = ctx?.conn?.__subbot ? String(ctx.conn.__subbot) : ''
  return botContext.run(key, () => handleSpamInner(m, ctx))
}
