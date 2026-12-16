/**
 * BOTCRAFT LEGACY — Registro de actividad
 *
 * Guarda en `data/logs/activity.log` (una línea JSON por evento) cada mensaje
 * que recibe el bot, cada comando con su resultado, cada cambio de conexión,
 * cada error y cada intervención del watchdog. Sirve para saber por qué dejó
 * de responder: si el mensaje llegó, si el comando existía, si se bloqueó por
 * permisos o si el proceso se cayó.
 *
 * Además mantiene `data/logs/status.json` con el estado de la conexión, que
 * sobrevive a los reinicios.
 *
 * Se puede desactivar con ACTIVITY_LOG=0.
 */
import path from 'path'
import fs from 'fs-extra'
import config from '../config.js'
import { log } from './print.js'

export const ACTIVITY_LIMITS = {
  maxBytes: 4 * 1024 * 1024,
  keepInMemory: 400,
  bodyChars: 180
}

const logsDir = () => path.join(config.dataDir, 'logs')
const logFile = () => path.join(logsDir(), 'activity.log')
const statusFile = () => path.join(logsDir(), 'status.json')

let buffer = []
let timer = null
let writing = false
let warned = false
let hydrated = false
const memory = []
let statusCache = null
let statusTimer = null

const shorten = (value, limit = ACTIVITY_LIMITS.bodyChars) => {
  const text = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > limit ? `${text.slice(0, limit)}…` : text
}

/**
 * Carga los últimos eventos del archivo para que `#actividad` siga mostrando
 * el historial después de un reinicio (por ejemplo, tras una caída).
 */
const hydrate = () => {
  if (hydrated) return
  hydrated = true
  try {
    if (!fs.existsSync(logFile())) return
    const raw = fs.readFileSync(logFile(), 'utf8')
    const newest = memory.length ? memory[0].ts : Infinity
    const entries = []
    for (const line of raw.trim().split('\n').slice(-ACTIVITY_LIMITS.keepInMemory)) {
      try {
        const entry = JSON.parse(line)
        if (entry?.type && Number(entry.ts) < newest) entries.push(entry)
      } catch {
        /* línea cortada por una caída: se ignora */
      }
    }
    entries.sort((a, b) => Number(a.ts) - Number(b.ts))
    memory.unshift(...entries)
    if (memory.length > ACTIVITY_LIMITS.keepInMemory) {
      memory.splice(0, memory.length - ACTIVITY_LIMITS.keepInMemory)
    }
  } catch {
    /* si el archivo no se puede leer, se sigue con la memoria */
  }
}

const readStatusSync = () => {
  try {
    return fs.readJsonSync(statusFile())
  } catch {
    return {}
  }
}

/**
 * Estado persistente de la conexión (lo escribe la conexión y el watchdog).
 */
export const setStatus = (patch = {}) => {
  statusCache = { ...(statusCache || readStatusSync()), ...patch }
  if (statusTimer) return statusCache
  statusTimer = setTimeout(async () => {
    statusTimer = null
    try {
      await fs.ensureDir(logsDir())
      await fs.writeJson(statusFile(), statusCache)
    } catch {
      /* el estado es informativo: si no se puede guardar, sigue en memoria */
    }
  }, 1000)
  if (typeof statusTimer.unref === 'function') statusTimer.unref()
  return statusCache
}

export const getStatus = () => {
  if (!statusCache) statusCache = readStatusSync()
  return statusCache
}

const rotate = async () => {
  const stat = await fs.stat(logFile()).catch(() => null)
  if (!stat || stat.size < ACTIVITY_LIMITS.maxBytes) return
  await fs.move(logFile(), `${logFile()}.1`, { overwrite: true }).catch(() => {})
}

/**
 * Añade un evento al registro. Devuelve la entrada creada.
 */
export const record = (type, data = {}) => {
  if (!config.activity?.enabled) return null
  const entry = { at: new Date().toISOString(), ts: Date.now(), type }
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined || value === null || value === '') continue
    if (typeof value === 'string') {
      entry[key] = shorten(value, key === 'error' || key === 'stack' ? 400 : ACTIVITY_LIMITS.bodyChars)
    } else {
      entry[key] = value
    }
  }

  memory.push(entry)
  if (memory.length > ACTIVITY_LIMITS.keepInMemory) {
    memory.splice(0, memory.length - ACTIVITY_LIMITS.keepInMemory)
  }
  buffer.push(entry)
  scheduleFlush()
  return entry
}

export const flush = async () => {
  if (writing || !buffer.length) return
  writing = true
  const batch = buffer.splice(0, buffer.length)
  try {
    await fs.ensureDir(logsDir())
    const text = batch.map((entry) => JSON.stringify(entry)).join('\n')
    await fs.appendFile(logFile(), `${text}\n`)
    await rotate()
  } catch (error) {
    // Se devuelven al buffer (con límite) para reintentar en el próximo ciclo.
    buffer = [...batch, ...buffer].slice(-2000)
    if (!warned) {
      warned = true
      log.warn(`No se pudo escribir el registro de actividad: ${error.message}`)
    }
  } finally {
    writing = false
  }
}

function scheduleFlush() {
  if (timer) return
  timer = setTimeout(() => {
    timer = null
    flush()
  }, 500)
  if (typeof timer.unref === 'function') timer.unref()
}

export const recent = (limit = 20, type = null) => {
  hydrate()
  const list = type ? memory.filter((entry) => entry.type === type) : memory
  const size = Math.max(1, Math.min(Number(limit) || 20, memory.length || 1))
  return list.slice(-size)
}

export const summary = () => {
  hydrate()
  const counts = {}
  for (const entry of memory) counts[entry.type] = Number(counts[entry.type] || 0) + 1
  return { counts, kept: memory.length, status: getStatus() }
}

export const lastActivityAt = () => {
  hydrate()
  return memory.length ? memory[memory.length - 1].ts : 0
}

const activity = {
  record,
  flush,
  recent,
  summary,
  setStatus,
  status: getStatus,
  lastActivityAt,
  message: (data = {}) => record('message', data),
  command: (data = {}) => record('command', data),
  connection: (data = {}) => {
    const entry = record('connection', data)
    if (data.status === 'open') {
      setStatus({ connected: true, lastOpenAt: Date.now(), lastClose: null })
    } else if (data.status === 'close') {
      setStatus({
        connected: false,
        lastCloseAt: Date.now(),
        lastClose: { code: data.code, reason: data.reason, at: data.at }
      })
    }
    return entry
  },
  error: (source, error) =>
    record('error', {
      source,
      error: error?.message || String(error || 'error desconocido'),
      stack: (error?.stack || '').split('\n').slice(0, 4).join(' | ')
    }),
  watchdog: (action, reason) => {
    const entry = record('watchdog', { action, reason })
    const status = getStatus()
    setStatus({
      watchdog: {
        lastAction: action,
        lastReason: reason,
        lastAt: Date.now(),
        reconnects: Number(status.watchdog?.reconnects || 0) + (action === 'reconnect' ? 1 : 0),
        restarts: Number(status.watchdog?.restarts || 0) + (action === 'restart' ? 1 : 0)
      }
    })
    return entry
  }
}

export { memory as activityMemory }
export default activity
