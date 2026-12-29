import crypto from 'crypto'
import axios from 'axios'
import { areJidsSameUser, jidNormalizedUser } from 'yo-soy-yo-baileys'
import config from '../config.js'
import db from './database.js'

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const digitsOf = (value = '') => String(value).replace(/\D/g, '')

export const bareJid = (jid = '') => String(jid).split('@')[0].split(':')[0]

export const normalizeJid = (jid) => (jid ? jidNormalizedUser(jid) : jid)

export const isGroupJid = (jid) => typeof jid === 'string' && jid.endsWith('@g.us')

export const isStatusJid = (jid) => jid === 'status@broadcast'

export const sameJid = (a, b) => {
  if (!a || !b) return false
  if (a === b) return true
  try {
    return areJidsSameUser(a, b)
  } catch {
    return bareJid(a) === bareJid(b)
  }
}

export const isOwner = (jid) => {
  if (!jid) return false
  const number = digitsOf(bareJid(jid))
  if (config.owners.some((owner) => digitsOf(owner.number) === number)) return true
  const extra = db.data?.settings?.extraOwners
  return Array.isArray(extra) && extra.some((item) => digitsOf(item) === number)
}

export const isMod = (jid) => {
  const number = digitsOf(bareJid(jid))
  return isOwner(jid) || config.mods.some((mod) => digitsOf(mod) === number)
}

export const isPremium = (jid) => {
  const number = digitsOf(bareJid(jid))
  return isMod(jid) || config.premiums.some((premium) => digitsOf(premium) === number)
}

export const randomInt = (min, max) => crypto.randomInt(min, max)

export const pickRandom = (items = []) => items[Math.floor(Math.random() * items.length)]

export const randomId = (size = 16) => crypto.randomBytes(size).toString('hex')

export const formatBytes = (bytes = 0) => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export const formatDuration = (seconds = 0) => {
  const total = Math.max(0, Math.floor(Number(seconds) || 0))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  if (h) return `${h}h ${m}m ${s}s`
  if (m) return `${m}m ${s}s`
  return `${s}s`
}

export const formatNumber = (value = 0) => Number(value || 0).toLocaleString('es-ES')

export const isUrl = (text = '') => /(https?:\/\/[^\s]+)/i.test(text)

export const firstUrl = (text = '') => (String(text).match(/https?:\/\/[^\s]+/i) || [])[0] || ''

export const cleanPhoneNumber = (input = '') => {
  let number = digitsOf(input)
  if (number.startsWith('00')) number = number.slice(2)
  return number
}

export const isValidPhoneNumber = (input = '') => {
  const number = cleanPhoneNumber(input)
  return number.length >= 8 && number.length <= 15 && !number.startsWith('0')
}

export const formatPhone = (input = '') => `+${cleanPhoneNumber(input)}`

/**
 * Descarga cualquier URL y devuelve un Buffer.
 */
export const getBuffer = async (url, options = {}) => {
  if (!url) throw new Error('URL vacía')
  const response = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: options.timeout || config.downloads.timeoutMs,
    maxContentLength: (options.maxMb || config.downloads.maxFileMb) * 1024 * 1024,
    maxBodyLength: (options.maxMb || config.downloads.maxFileMb) * 1024 * 1024,
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      ...(options.headers || {})
    }
  })
  return Buffer.from(response.data)
}

export const getJson = async (url, options = {}) => {
  const response = await axios.get(url, {
    timeout: options.timeout || config.downloads.timeoutMs,
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      accept: 'application/json',
      ...(options.headers || {})
    }
  })
  return response.data
}

/** Petición POST con formulario (application/x-www-form-urlencoded). */
export const postForm = async (url, data = {}, options = {}) => {
  const body = new URLSearchParams(data).toString()
  const response = await axios.post(url, body, {
    timeout: options.timeout || config.downloads.timeoutMs,
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      'content-type': 'application/x-www-form-urlencoded',
      accept: 'application/json',
      ...(options.headers || {})
    }
  })
  return response.data
}

export const metadataCache = new Map()
const METADATA_TTL = 45 * 1000

export const getGroupMetadata = async (conn, jid, { force = false } = {}) => {
  const cached = metadataCache.get(jid)
  if (!force && cached && Date.now() - cached.time < METADATA_TTL) return cached.data
  const data = await conn.groupMetadata(jid)
  metadataCache.set(jid, { data, time: Date.now() })
  return data
}

export const invalidateGroupMetadata = (jid) => metadataCache.delete(jid)

export const participantMatches = (participant, jid) => {
  if (!participant || !jid) return false
  const ids = [participant.id, participant.jid, participant.phoneNumber, participant.lid].filter(Boolean)
  return ids.some((id) => sameJid(id, jid) || bareJid(id) === bareJid(jid))
}

export const getGroupAdmins = (metadata) =>
  (metadata?.participants || [])
    .filter((participant) => participant.admin === 'admin' || participant.admin === 'superadmin')
    .map((participant) => participant.phoneNumber || participant.id)

export const isGroupAdmin = (metadata, jid) => {
  if (!metadata || !jid) return false
  return (metadata.participants || []).some(
    (participant) =>
      (participant.admin === 'admin' || participant.admin === 'superadmin') && participantMatches(participant, jid)
  )
}

export const isBotGroupAdmin = (metadata, botJid) => isGroupAdmin(metadata, botJid)

/**
 * Nombre visible de un usuario para mostrarlo en los mensajes.
 *
 * Nunca devuelve un JID ni un LID: usa el nombre del participante del grupo
 * y, si no hay nombre, cae al número de teléfono.
 */
export const displayName = (jid, metadata) => {
  if (!jid) return ''
  const participants = metadata?.participants || []
  const match = participants.find((participant) => participantMatches(participant, jid))
  const raw = String(jid)

  if (match?.name) return match.name
  if (match?.notify) return match.notify

  // Con LID no siempre hay número: se prefiere el teléfono real del participante.
  const phone = match?.phoneNumber || match?.jid || raw
  return bareJid(phone)
}

/** Texto listo para mostrar: @Nombre o, si no hay nombre, @número. */
export const mentionText = (jid, metadata) => `@${displayName(jid, metadata)}`

/**
 * JID real que se pone en `mentions`. Si el usuario viene como @lid se busca
 * su teléfono real en los participantes del grupo.
 */
export const mentionJid = (jid, metadata = null) => {
  if (!jid) return ''
  const raw = String(jid)
  if (raw.endsWith('@lid')) {
    const match = (metadata?.participants || []).find((participant) => participantMatches(participant, raw))
    const phone = [match?.phoneNumber, match?.jid].find((value) => value && !String(value).endsWith('@lid'))
    if (phone) return String(phone)
  }
  return raw.includes('@') ? raw : `${raw}@s.whatsapp.net`
}

/** Token @número que WhatsApp convierte en la mención real con el nombre. */
export const mentionToken = (jid, metadata = null) => `@${bareJid(mentionJid(jid, metadata))}`

export const titleCase = (text = '') =>
  String(text)
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase())

export const truncate = (text = '', max = 120) =>
  String(text).length > max ? `${String(text).slice(0, max - 1)}…` : String(text)

export const pad = (text = '', width = 12) => String(text).padEnd(width)

export const getUptime = () => {
  const seconds = process.uptime()
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)
  const parts = []
  if (days) parts.push(`${days}d`)
  if (hours) parts.push(`${hours}h`)
  if (minutes) parts.push(`${minutes}m`)
  parts.push(`${secs}s`)
  return parts.join(' ')
}

/**
 * Resuelve el usuario objetivo de un comando (mención, cita o número).
 */
export const resolveTargetJid = (m, text = '') => {
  if (m?.mentionedJid?.length) return m.mentionedJid[0]
  if (m?.quoted?.sender) return m.quoted.sender
  const number = cleanPhoneNumber(text)
  return number ? `${number}@s.whatsapp.net` : ''
}

/**
 * Devuelve el número de teléfono real de un JID. Si es un LID, lo busca en
 * los participantes del grupo (phoneNumber/jid). Devuelve '' si no lo sabe.
 */
export const phoneFromJid = (jid, metadata = null) => {
  if (!jid) return ''
  const raw = String(jid)
  if (!raw.endsWith('@lid')) {
    const own = bareJid(raw).replace(/\D/g, '')
    if (isValidPhoneNumber(own)) return own
  }
  const match = (metadata?.participants || []).find((participant) => participantMatches(participant, jid))
  for (const candidate of [match?.phoneNumber, match?.jid, raw.endsWith('@lid') ? null : match?.id]) {
    if (!candidate) continue
    const value = String(candidate)
    if (value.endsWith('@lid')) continue
    const digits = bareJid(value).replace(/\D/g, '')
    if (isValidPhoneNumber(digits)) return digits
  }
  return ''
}

/**
 * Número objetivo de un comando: primero la mención (resolviendo LID con
 * los participantes del grupo), si no hay mención usa el texto escrito.
 */
export const targetNumber = (m, text = '', metadata = null) => {
  if (m?.mentionedJid?.length) {
    const mentioned = phoneFromJid(m.mentionedJid[0], metadata)
    if (mentioned) return mentioned
  }
  return cleanPhoneNumber(text)
}

export const isNumeric = (value) => /^-?\d+(\.\d+)?$/.test(String(value).trim())

export const escapeRegExp = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
