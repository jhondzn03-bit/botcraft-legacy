/**
 * Acciones sobre los chats del número conectado:
 * archivar grupos, marcar chats como leídos y limpiar el grupo cuando sacan al bot.
 */
import { sleep } from './functions.js'

const DELAY_MS = 250

const isChatJid = (jid = '') => {
  const value = String(jid)
  if (value === 'status@broadcast') return false
  if (value.endsWith('@newsletter')) return false
  return /@(g\.us|s\.whatsapp\.net|c\.us|lid|broadcast)$/.test(value)
}

export const groupJids = async (conn) => {
  const groups = await conn.groupFetchAllParticipating()
  return Object.keys(groups || {}).filter((jid) => jid.endsWith('@g.us'))
}

export const allChatJids = async (conn, db) => {
  const set = new Set()
  try {
    for (const jid of await groupJids(conn)) set.add(jid)
  } catch {
    /* sin lista de grupos: se usan los chats guardados */
  }
  for (const source of [db?.data?.chats, conn?.chats, conn?.store?.chats]) {
    if (!source || typeof source !== 'object') continue
    for (const jid of Object.keys(source)) {
      if (isChatJid(jid)) set.add(jid)
    }
  }
  return [...set]
}

const applyChatMod = async (conn, mod, jid) => {
  if (typeof conn?.chatModify !== 'function') return false
  try {
    await conn.chatModify(mod, jid)
    return true
  } catch {
    return false
  }
}

const runOverChats = async (conn, jids, mod) => {
  let done = 0
  let failed = 0
  for (const jid of jids) {
    if (await applyChatMod(conn, mod, jid)) done += 1
    else failed += 1
    if (done + failed < jids.length) await sleep(DELAY_MS)
  }
  return { total: jids.length, done, failed }
}

export const archiveAllGroups = async (conn) => {
  const jids = await groupJids(conn)
  return runOverChats(conn, jids, { archive: true, lastMessages: [] })
}

export const readAllChats = async (conn, db) => {
  const jids = await allChatJids(conn, db)
  return runOverChats(conn, jids, { markRead: true, lastMessages: [] })
}

/* ───────────── bot sacado de un grupo ───────────── */

const userOf = (value) => {
  if (!value) return ''
  const raw = typeof value === 'string' ? value : ''
  return String(raw).split('@')[0].split(':')[0]
}

const usersIn = (value) => {
  if (!value) return []
  if (typeof value === 'string') {
    const user = userOf(value)
    return user ? [user] : []
  }
  if (typeof value !== 'object') return []
  return ['id', 'lid', 'phoneNumber', 'jid']
    .map((key) => userOf(value[key]))
    .filter(Boolean)
}

/** Devuelve true cuando el participante es el propio bot (principal o subbot). */
export const isBotParticipant = (conn, participant) => {
  const ids = new Set()
  for (const source of [conn?.user?.id, conn?.user?.lid, conn?.user?.phoneNumber, conn?.__subbot]) {
    for (const user of usersIn(source)) ids.add(user)
  }
  if (!ids.size) return false
  return usersIn(participant).some((user) => ids.has(user))
}

/**
 * Cuando sacan al bot del grupo: archiva el chat, limpia sus mensajes y lo
 * quita de las listas locales (caché de chats y base de datos).
 */
export const forgetGroup = async (conn, jid, db) => {
  const id = String(jid || '')
  const result = { jid: id, archived: false, cleared: false, removed: false }
  if (!id.endsWith('@g.us')) return result

  if (typeof conn?.chatModify === 'function') {
    try {
      await conn.chatModify({ archive: true, lastMessages: [] }, id)
      result.archived = true
    } catch {
      /* el chat ya no está en el dispositivo */
    }
    try {
      await conn.chatModify({ clear: true, lastMessages: [] }, id)
      result.cleared = true
    } catch {
      /* la conexión no permite limpiar el chat */
    }
  }

  for (const source of [conn?.chats, conn?.store?.chats]) {
    if (source && typeof source === 'object' && id in source) {
      delete source[id]
      result.removed = true
    }
  }
  if (db?.data?.chats && id in db.data.chats) {
    delete db.data.chats[id]
    result.removed = true
    if (typeof db.scheduleSave === 'function') db.scheduleSave(500)
  }
  return result
}
