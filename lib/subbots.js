/**
 * Subbots de BOTCRAFT LEGACY: cada subbot es un socket de WhatsApp aparte
 * (con su propia sesión en session-subs/<número>/) que usa los mismos plugins.
 * Datos en data/subbots.json.
 */
import fs from 'fs'
import path from 'path'
import pino from 'pino'
import {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  makeWASocket,
  useMultiFileAuthState
} from 'yo-soy-yo-baileys'
import NodeCache from 'node-cache'
import config from '../config.js'
import db from './database.js'
import { handler, handleGroupParticipants, handleGroupUpdate } from '../handler.js'
import { sleep } from './functions.js'
import { hook as hookRstc } from './rstc.cjs'
import { generatePairingCode, isEightDigitCode, waitForSocketOpen } from './pairing.js'
import { registerSub, unregisterSub, clearSubs } from './sub-registry.js'

const FILE = path.join(process.cwd(), 'data', 'subbots.json')
const DIR = path.join(process.cwd(), 'session-subs')
const logger = pino({ level: 'silent' })

const sessions = new Map()
let mainSock = null
let started = false

// Si un subbot con sesión guardada no conecta en este tiempo, se reinicia solo.
const SUB_CONNECT_TIMEOUT_MS = Number(process.env.SUB_CONNECT_TIMEOUT_MS || 45000)
const SUB_RETRY_DELAY_MS = 5000

const readState = () => {
  try {
    const json = JSON.parse(fs.readFileSync(FILE, 'utf8'))
    return {
      numbers: [...new Set((json.numbers || []).map(String))],
      pending: json.pending || {},
      names: json.names || {},
      paused: [...new Set((json.paused || []).map(String))]
    }
  } catch {
    return { numbers: [], pending: {}, names: {}, paused: [] }
  }
}

const writeState = (state) => {
  fs.mkdirSync(path.dirname(FILE), { recursive: true })
  const out = {
    numbers: [...new Set(state.numbers.map(String))],
    pending: state.pending || {},
    names: state.names || {},
    paused: [...new Set((state.paused || []).map(String))]
  }
  fs.writeFileSync(FILE, JSON.stringify(out, null, 2))
}

export const cleanNumber = (input) => {
  const number = String(input || '').replace(/\D/g, '')
  if (number.length < 8 || number.length > 15) {
    throw new Error('Número inválido. Ejemplo: 50312345678')
  }
  return number
}

export const cleanSubNumber = cleanNumber

export const listSubs = () => {
  const state = readState()
  return state.numbers.map((num) => {
    const s = sessions.get(num)
    return {
      number: num,
      name: state.names[num] || null,
      connected: Boolean(s?.connected),
      status: s?.connected ? 'conectado' : s?.status || 'apagado',
      code: s?.code || null,
      waiting: Boolean(state.pending[num]),
      paused: state.paused.includes(num)
    }
  })
}

export const subCount = () => readState().numbers.length

export const subInfo = (input) => {
  const number = cleanNumber(input)
  const state = readState()
  if (!state.numbers.includes(number)) return null
  const s = sessions.get(number)
  return {
    number,
    name: state.names[number] || null,
    connected: Boolean(s?.connected),
    status: s?.connected ? 'conectado' : s?.status || 'apagado',
    code: s?.code || null,
    waiting: Boolean(state.pending[number]),
    paused: state.paused.includes(number)
  }
}

/** Guarda el mensaje de pasos para borrarlo cuando el subbot se conecte. */
export const setPending = (number, key) => {
  if (!key?.id) return
  const state = readState()
  state.pending[number] = {
    chat: key.remoteJid || `${config.owners[0]?.number || ''}@s.whatsapp.net`,
    id: key.id,
    participant: key.participant || undefined,
    at: Date.now()
  }
  writeState(state)
}

const notifyOwner = async (text) => {
  const sock = mainSock
  const owner = config.owners?.[0]?.number
  if (!sock || !owner) return
  try {
    await sock.sendMessage(`${String(owner).replace(/\D/g, '')}@s.whatsapp.net`, { text })
  } catch {}
}

const notifyConnected = async (number, pending) => {
  const sock = mainSock
  if (!sock) return
  const chat = pending?.chat || `${config.owners[0]?.number || ''}@s.whatsapp.net`
  if (pending?.id) {
    try {
      await sock.sendMessage(chat, {
        delete: {
          remoteJid: chat,
          fromMe: true,
          id: pending.id,
          ...(pending.participant ? { participant: pending.participant } : {})
        }
      })
    } catch {}
  }
  const name = readState().names?.[number]
  try {
    await sock.sendMessage(chat, {
      text: [
        '✅ *¡Has conectado un subbot!*',
        '',
        `🤖 Número: +${number}${name ? ` (${name})` : ''}`,
        `🛠️ Ahora *${config.botName}* responde también desde ese número.`,
        '',
        '> Escribe *.menu* desde ese WhatsApp para probarlo.'
      ].join('\n'),
      mentions: [`${number}@s.whatsapp.net`]
    })
  } catch {}
}

const startOne = async (number) => {
  if (sessions.has(number)) return sessions.get(number)

  const dir = path.join(DIR, number)
  fs.mkdirSync(dir, { recursive: true })
  const { state, saveCreds } = await useMultiFileAuthState(dir)
  const versionInfo = await fetchLatestBaileysVersion().catch(() => null)
  const version = versionInfo?.version || [2, 3000, 1015901307]

  const msgRetryCounterCache = new NodeCache({ stdTTL: 0, checkperiod: 0 })
  const userDevicesCache = new NodeCache({ stdTTL: 0, checkperiod: 0 })
  const sock = makeWASocket({
    version,
    logger,
    browser: config.connection.browser,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger)
    },
    // Igual que el bot principal: si el subbot no anuncia "en línea",
    // WhatsApp le entrega los mensajes con retraso y parece que no responde.
    markOnlineOnConnect: config.connection.markOnlineOnConnect !== false,
    syncFullHistory: false,
    connectTimeoutMs: config.connection.connectTimeoutMs,
    keepAliveIntervalMs: 30000,
    retryRequestDelayMs: 2000,
    defaultQueryTimeoutMs: 30000,
    msgRetryCounterCache,
    userDevicesCache
  })

  sock.__subbot = number
  hookRstc(sock)
  registerSub(number, sock)
  const session = { number, sock, connected: false, status: 'iniciando', code: null }
  sessions.set(number, session)

  sock.ev.on('creds.update', saveCreds)

  sock.ev.on('groups.update', (updates) => {
    for (const update of Array.isArray(updates) ? updates : [updates]) {
      handleGroupUpdate(sock, update).catch(() => {})
    }
  })

  sock.ev.on('group-participants.update', (update) => {
    handleGroupParticipants(sock, update).catch((error) =>
      console.error('[subbot grupo]', error.message)
    )
  })

  if (!sock.chats) sock.chats = {}
  sock.ev.on('chats.set', ({ chats } = {}) => {
    for (const c of Array.isArray(chats) ? chats : chats ? [chats] : []) {
      if (!c?.id || c.id === 'status@broadcast') continue
      sock.chats[c.id] = { ...(sock.chats[c.id] || {}), ...c, isChats: true }
    }
  })
  sock.ev.on('chats.upsert', (payload) => {
    const list = Array.isArray(payload) ? payload : payload ? [payload] : []
    for (const c of list) {
      if (!c?.id || c.id === 'status@broadcast') continue
      sock.chats[c.id] = { ...(sock.chats[c.id] || {}), ...c, isChats: true }
    }
  })
  sock.ev.on('messages.upsert', (upsert) => {
    if (readState().paused.includes(number)) return
    handler(sock, upsert).catch((error) => console.error('[subbot handler]', error.stack || error.message))
  })

  // Vigila que el subbot conecte de verdad. Si el socket queda colgado, se
  // cierra y se vuelve a intentar con la misma sesión guardada.
  if (state.creds?.registered) {
    session.connectTimer = setTimeout(() => {
      if (session.connected || session.reloading || sessions.get(number) !== session) return
      console.error(`[subbot ${number}] sin conexión tras ${SUB_CONNECT_TIMEOUT_MS} ms; reintentando`)
      session.reloading = true
      try {
        sock.end(undefined)
      } catch {}
      unregisterSub(number)
      sessions.delete(number)
      if (readState().numbers.includes(number)) {
        setTimeout(() => {
          startOne(number).catch((error) => console.error(`[subbot ${number}]`, error.message))
        }, SUB_RETRY_DELAY_MS)
      }
    }, SUB_CONNECT_TIMEOUT_MS)
    if (typeof session.connectTimer.unref === 'function') session.connectTimer.unref()
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update
    if (connection === 'open') {
      if (session.connectTimer) {
        clearTimeout(session.connectTimer)
        session.connectTimer = null
      }
      session.connected = true
      session.status = 'conectado'
      session.code = null
      console.log(`✅ Subbot ${number} conectado`)
      const st = readState()
      const pending = st.pending[number]
      if (pending) {
        delete st.pending[number]
        writeState(st)
        notifyConnected(number, pending).catch(() => {})
      }
    }
    if (connection === 'close') {
      session.connected = false
      if (session.connectTimer) {
        clearTimeout(session.connectTimer)
        session.connectTimer = null
      }
      // Un recargado manual cierra el socket a propósito: no reconectar aquí.
      if (session.reloading) return
      if (sessions.get(number)?.sock === sock) unregisterSub(number)
      const code = lastDisconnect?.error?.output?.statusCode
      console.error(`[subbot ${number}] conexión cerrada${code ? ` (código ${code})` : ''}`)
      // 403: WhatsApp rechaza la sesión del subbot (número restringido).
      // Reintentar cada 5 s solo gasta recursos: se detiene y se avisa.
      if (code === 403 || code === DisconnectReason.forbidden) {
        session.status = 'rechazado por WhatsApp (403)'
        session.connected = false
        console.error(`[subbot ${number}] rechazado (403). No se reintenta; vuelve a vincularlo.`)
        notifyOwner(
          `⚠️ *Subbot +${number} rechazado por WhatsApp (403)*\n\n` +
            `El número puede estar restringido o la sesión ya no sirve.\n` +
            `Quítalo con *.delsub ${number}* y vincúlalo de nuevo con *.addsub ${number}* ` +
            `(usa otro número si el rechazo continúa).`
        ).catch(() => {})
        return
      }
      // 440: otra sesión abrió con el mismo número; no se pelea con ella.
      if (code === DisconnectReason.connectionReplaced || code === 440) {
        session.status = 'otra sesión abrió con este número (440)'
        session.connected = false
        console.error(`[subbot ${number}] conexión reemplazada (440). No se reintenta.`)
        notifyOwner(
          `⚠️ *Subbot +${number}*: otra sesión abrió con ese número (código 440).\n` +
            `Cierra la otra sesión o usa *.delsub ${number}* y vincúlalo otra vez.`
        ).catch(() => {})
        return
      }
      console.error(`[subbot ${number}] se reintentará en ${Math.round(SUB_RETRY_DELAY_MS / 1000)} s`)
      if (code === DisconnectReason.loggedOut) {
        session.status = 'sesión cerrada'
        // La sesión quedó invalidada: se borra la carpeta para que un nuevo
        // .addsub pida un código limpio y no choque con credenciales viejas.
        try {
          fs.rmSync(path.join(DIR, number), { recursive: true, force: true })
        } catch {}
        const st = readState()
        st.numbers = st.numbers.filter((n) => n !== number)
        delete st.pending[number]
        delete st.names[number]
        st.paused = st.paused.filter((n) => n !== number)
        writeState(st)
        sessions.delete(number)
        console.log(`⚠️ Subbot ${number}: sesión cerrada, lo quité de la lista`)
        return
      }
      session.status = 'reconectando'
      setTimeout(() => {
        if (sessions.get(number)?.sock === sock) sessions.delete(number)
        if (readState().numbers.includes(number)) {
          startOne(number).catch((error) => console.error(`[subbot ${number}]`, error.message))
        }
      }, SUB_RETRY_DELAY_MS)
    }
  })

  if (!state.creds.registered) {
    session.status = 'solicitando código'
    try {
      await waitForSocketOpen(sock, 15000)
      await sleep(500)
      const code = generatePairingCode()
      let returned
      try {
        returned = await sock.requestPairingCode(number, code)
      } catch {
        // Algunos números exigen el formato estándar de WhatsApp.
        returned = await sock.requestPairingCode(number)
      }
      const finalCode = String(returned || code)
      session.code = isEightDigitCode(finalCode) ? finalCode : finalCode
      session.status = 'esperando código'
      console.log(`🔗 Subbot ${number}: código ${session.code}`)
    } catch (error) {
      session.status = `error: ${String(error.message || error).slice(0, 80)}`
    }
  }

  return session
}

const codeRequests = new Map()

// Pide un código nuevo para un número y espera a que esté listo.
const requestCode = async (number) => {
  if (codeRequests.has(number)) return codeRequests.get(number)
  const task = (async () => {
    const old = sessions.get(number)
    if (old) {
      try {
        old.sock.end(undefined)
      } catch {}
      sessions.delete(number)
    }
    const session = await startOne(number)
    for (let i = 0; i < 80; i += 1) {
      if (session.code || session.connected || String(session.status).startsWith('error')) break
      await sleep(250)
    }
    return {
      number,
      code: session.code,
      status: session.status,
      connected: session.connected
    }
  })()
  codeRequests.set(number, task)
  try {
    return await task
  } finally {
    codeRequests.delete(number)
  }
}

export const addSub = async (input, sock = null) => {
  if (sock) mainSock = sock
  const number = cleanNumber(input)
  const state = readState()
  if (!state.numbers.includes(number)) {
    const max = Number(db.data?.settings?.maxSubs || 0)
    if (max > 0 && state.numbers.length >= max) {
      throw new Error(`Límite de subbots alcanzado (${max}).`)
    }
    state.numbers.push(number)
    writeState(state)
  }
  const existing = sessions.get(number)
  if (existing?.connected) return { number, connected: true, status: 'conectado' }
  return requestCode(number)
}

export const subCode = async (input, sock = null) => {
  if (sock) mainSock = sock
  const number = cleanNumber(input)
  const state = readState()
  if (!state.numbers.includes(number)) {
    const max = Number(db.data?.settings?.maxSubs || 0)
    if (max > 0 && state.numbers.length >= max) {
      throw new Error(`Límite de subbots alcanzado (${max}).`)
    }
    state.numbers.push(number)
    writeState(state)
  }
  const existing = sessions.get(number)
  if (existing?.connected) return { number, connected: true, status: 'conectado' }
  return requestCode(number)
}

export const removeSub = async (input) => {
  const number = cleanNumber(input)
  const session = sessions.get(number)
  if (session) {
    try {
      await session.sock.logout().catch(() => {})
      session.sock.end(undefined)
    } catch {}
    sessions.delete(number)
  }
  unregisterSub(number)
  // Cerrar sesión invalida las credenciales; se borran para poder revincular.
  try {
    fs.rmSync(path.join(DIR, number), { recursive: true, force: true })
  } catch {}
  const state = readState()
  state.numbers = state.numbers.filter((n) => n !== number)
  delete state.pending[number]
  delete state.names[number]
  state.paused = state.paused.filter((n) => n !== number)
  writeState(state)
  return number
}

export const renameSub = async (input, name) => {
  const number = cleanNumber(input)
  const state = readState()
  if (!state.numbers.includes(number)) throw new Error('Ese número no es un subbot')
  const clean = String(name || '').trim().slice(0, 30)
  if (!clean) throw new Error('Escribe el nombre: *.subname 50312345678 MiBot*')
  state.names[number] = clean
  writeState(state)
  return { number, name: clean }
}

export const pauseSub = async (input, paused) => {
  const number = cleanNumber(input)
  const state = readState()
  if (!state.numbers.includes(number)) throw new Error('Ese número no es un subbot')
  if (paused) {
    if (!state.paused.includes(number)) state.paused.push(number)
  } else {
    state.paused = state.paused.filter((n) => n !== number)
  }
  writeState(state)
  return { number, paused }
}

/** Al arrancar el bot principal, reactiva los subbots guardados. */
export const startSubs = async (sock = null) => {
  if (sock) mainSock = sock
  started = true
  const list = readState().numbers
  for (const number of list) {
    try {
      await startOne(number)
      console.log(`🔗 Subbot ${number} iniciado`)
    } catch (error) {
      console.error(`[subbot ${number}]`, error.message)
    }
  }
  return list.length
}

/**
 * Recarga los subbots sin reiniciar el servidor: cierra cada socket con su
 * sesión guardada y lo vuelve a conectar. No pide códigos nuevos.
 */
export const reloadSubs = async (sock = null) => {
  if (sock) mainSock = sock
  started = true
  const list = readState().numbers
  const results = []
  for (const number of list) {
    const old = sessions.get(number)
    if (old) {
      old.reloading = true
      try {
        old.sock.end(undefined)
      } catch {}
      unregisterSub(number)
      sessions.delete(number)
    }
    try {
      const session = await startOne(number)
      results.push({ number, ok: true, status: session.status, connected: session.connected })
    } catch (error) {
      results.push({ number, ok: false, error: error.message })
    }
  }
  return { total: list.length, results, at: Date.now() }
}

export const stopSubs = () => {
  for (const session of sessions.values()) {
    try {
      session.sock.end(undefined)
    } catch {}
  }
  sessions.clear()
  clearSubs()
  started = false
}
