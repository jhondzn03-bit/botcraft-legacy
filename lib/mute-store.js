import fs from 'node:fs'
import path from 'node:path'

const file = path.join(process.cwd(), 'data', 'muted-users.json')

function load() {
  try {
    if (!fs.existsSync(file)) return {}
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

export function isMuted(chat, user) {
  const data = load()
  return Boolean(data[chat]?.includes(user))
}

export function muteUser(chat, user) {
  const data = load()
  if (!data[chat]) data[chat] = []
  if (!data[chat].includes(user)) data[chat].push(user)
  save(data)
}

export function unmuteUser(chat, user) {
  const data = load()
  data[chat] = (data[chat] || []).filter(u => u !== user)
  save(data)
}

export async function deleteIfMuted(m, conn) {
  if (!m.isGroup) return false

  const user = m.key.participant || m.sender

  if (!isMuted(m.chat, user)) return false

  try {
    await conn.sendMessage(m.chat, {
      delete: m.key
    })
    return true
  } catch (e) {
    console.error('[MUTE] Error borrando mensaje:', e)
    return false
  }
}