/**
 * Acciones masivas sobre los chats del número conectado:
 * archivar todos los grupos y marcar todos los chats como leídos.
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
