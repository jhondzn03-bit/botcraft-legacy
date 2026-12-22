/**
 * Historial persistente de grupos de los que sacaron al bot.
 * Se guarda en data/kicked-groups.json, del más reciente al más viejo.
 */
import path from 'path'
import fs from 'fs-extra'
import config from '../config.js'

const MAX_ENTRIES = 500
let chain = Promise.resolve()

const file = () => path.join(config.dataDir, 'kicked-groups.json')

const read = async () => {
  try {
    const data = await fs.readJson(file())
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

const save = async (list) => {
  await fs.ensureDir(path.dirname(file()))
  const tmp = `${file()}.tmp`
  await fs.writeJson(tmp, list, { spaces: 1 })
  await fs.move(tmp, file(), { overwrite: true })
}

const enqueue = (task) => {
  const run = chain.then(task, task)
  chain = run.catch(() => {})
  return run
}

/**
 * Guarda o actualiza un grupo del que sacaron al bot. Deduplica por jid
 * para que cada grupo aparezca una sola vez, con la fecha más reciente.
 */
export const recordKickedGroup = ({ jid, subject, bot, at = Date.now() } = {}) =>
  enqueue(async () => {
    const id = String(jid || '')
    if (!id.endsWith('@g.us')) return null
    const entry = {
      jid: id,
      subject: subject ? String(subject).replace(/\s+/g, ' ').trim().slice(0, 120) : '',
      bot: bot ? String(bot).split('@')[0].split(':')[0].replace(/\D/g, '') : '',
      at: Number(at) || Date.now()
    }
    const list = await read()
    const next = [entry, ...list.filter((item) => item?.jid !== id)].slice(0, MAX_ENTRIES)
    await save(next)
    return entry
  })

export const listKickedGroups = async () => {
  await chain
  return read()
}

/** Quita un grupo del historial (se usa en las pruebas). */
export const removeKickedGroup = (jid) =>
  enqueue(async () => {
    const id = String(jid || '')
    const list = await read()
    const next = list.filter((item) => item?.jid !== id)
    if (next.length === list.length) return false
    await save(next)
    return true
  })
