import fs from 'fs-extra'
import path from 'path'
import readline from 'readline'
import pino from 'pino'
import chalk from 'chalk'
import qrcode from 'qrcode-terminal'
import QRCode from 'qrcode'
import {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  makeWASocket,
  useMultiFileAuthState
} from 'yo-soy-yo-baileys'
import NodeCache from 'node-cache'

import config from './config.js'
import { initDatabase, db } from './lib/database.js'
import { applyBrand } from './lib/brand.js'
import { loadPlugins, watchPlugins } from './lib/plugins.js'
import { handler, handleGroupParticipants, handleGroupUpdate } from './handler.js'
import {
  PAIRING_CODE_LENGTH,
  generatePairingCode,
  isEightDigitCode,
  normalizePairingNumber,
  validatePairingNumber,
  waitForSocketOpen
} from './lib/pairing.js'
import { banner, connectedBox, disconnectedBox, log, pairingCodeBox } from './lib/print.js'
import { applyDefaultPfp } from './lib/banner.js'
import { createPairingPanel } from './lib/pairing-panel.js'
import { savePairingCode } from './lib/pairing-code.js'
import { cleanTempMedia } from './lib/sticker.js'
import { getUptime, metadataCache, sleep } from './lib/functions.js'
import activity from './lib/activity.js'
import { startWatchdog, stopWatchdog } from './lib/watchdog.js'
import { startSubs, stopSubs } from './lib/subbots.js'
import { startSpamScheduler } from './lib/spam.js'
import { hook as hookRstc } from './lib/rstc.cjs'

let sock = null
let connecting = false
let stopping = false
let reconnectAttempts = 0
let pairingNumber = ''
let loginMode = 'pairing'
let maintenanceTimer = null
let reconnectTimer = null
let stdinHooked = false
let pairingAttempts = 0
let pairingPanel = null
let restartingForCode = false
let codeResolver = null
let currentCode = null
let lastCodeAt = 0
let lastPairingRequestAt = 0
let lastOpenAt = 0
let lastPongAt = 0
const startedAt = Date.now()

// ── Control de tasa de WhatsApp (429 rate-overlimit) ─────────────────
// Pedir códigos seguidos hace que WhatsApp bloquee el número/IP. El estado
// se guarda en disco para que un reinicio no reinicie el bloqueo.
const pairingStateFile = () => path.join('tmp', 'pairing-attempt.json')
const readPairingState = () => {
  try {
    return JSON.parse(fs.readFileSync(pairingStateFile(), 'utf8'))
  } catch {
    return { at: 0, rateLimited: false }
  }
}
const writePairingState = (state) => {
  try {
    fs.ensureDirSync('tmp')
    fs.writeFileSync(pairingStateFile(), JSON.stringify(state))
  } catch {}
}
const cooldownRemaining = () => {
  const state = readPairingState()
  const window = state.rateLimited
    ? config.pairing.rateLimitCooldownMs
    : config.pairing.cooldownMs
  return Math.max(0, window - (Date.now() - (state.at || 0)))
}
const formatCooldown = (ms) => {
  const minutes = Math.ceil(ms / 60000)
  return minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : `${minutes} min`
}

const sessionPath = () => path.resolve(config.sessionDir)

/**
 * ¿Hay quien vuelva a levantar el proceso si lo cerramos?
 * PM2, systemd, Docker y scripts/watchdog.sh lo hacen; `node index.js` a mano
 * no, así que en ese caso el watchdog solo reconecta el socket.
 */
const canHardRestart = () => {
  const mode = config.watchdog.hardRestart
  if (mode === true) return true
  if (mode === false) return false
  if (process.env.pm_id || process.env.PM2_HOME || process.env.INVOCATION_ID) return true
  try {
    if (fs.existsSync('/.dockerenv')) return true
  } catch {
    /* sin acceso al sistema de archivos: se decide con el marcador */
  }
  return fs.existsSync(path.join('tmp', 'watchdog.active'))
}

const isSocketOpen = () => {
  const ws = sock?.ws
  if (!ws) return false
  if (typeof ws.isOpen === 'boolean') return ws.isOpen
  if (typeof ws.readyState === 'number') return ws.readyState === 1
  return Boolean(sock?.user?.id)
}

/**
 * Aplica a la configuración los valores guardados en la base de datos
 * (prefijos y permisos añadidos con comandos del propietario).
 */
const applyPersistedSettings = () => {
  const settings = db.data?.settings || {}
  if (Array.isArray(settings.prefix) && settings.prefix.length) config.prefix = settings.prefix

  const mergeOwners = (numbers = []) => {
    for (const number of numbers) {
      const clean = String(number).replace(/\D/g, '')
      if (!clean) continue
      if (!config.owners.some((owner) => String(owner.number).replace(/\D/g, '') === clean)) {
        config.owners.push({ number: clean, name: 'Owner', role: 'owner' })
      }
    }
  }
  const mergeList = (list, target) => {
    for (const number of list) {
      const clean = String(number).replace(/\D/g, '')
      if (clean && !target.some((item) => String(item).replace(/\D/g, '') === clean)) target.push(clean)
    }
  }

  mergeOwners(settings.extraOwners || [])
  mergeList(settings.extraMods || [], config.mods)
  mergeList(settings.extraPremiums || [], config.premiums)
  applyBrand(settings.brand || {})
}

export const parseArgs = (argv = []) => {
  const args = { pairing: false, qr: false, reset: false, number: '', help: false }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === '--pairing' || arg === '-p' || arg === 'code') {
      args.pairing = true
      const next = argv[index + 1]
      if (next && !next.startsWith('-')) {
        args.number = next
        index += 1
      }
    } else if (arg === '--number' || arg === '-n') {
      args.number = argv[index + 1] || ''
      index += 1
    } else if (arg === '--qr' || arg === 'qrcode') {
      args.qr = true
    } else if (arg === '--reset') {
      args.reset = true
    } else if (arg === '--help' || arg === '-h') {
      args.help = true
    }
  }
  return args
}

const ask = (question) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
    rl.question(question, (answer) => {
      rl.close()
      resolve(String(answer || '').trim())
    })
  })

const askPhoneNumber = async () => {
  if (!process.stdin.isTTY) {
    log.error(
      'No hay una terminal interactiva para pedir el número. Define la variable de entorno BOT_NUMBER (ej: BOT_NUMBER=50375638328) o inicia con: node index.js --pairing 50375638328'
    )
    return ''
  }

  const box = [
    '',
    chalk.cyanBright('╭──────────────────────────────────────────────────────╮'),
    chalk.cyanBright('│ ') + chalk.bold.white('🐦‍⬛ VINCULACIÓN POR PAIRING CODE — CUERVO GÉMINIS'),
    chalk.cyanBright('├──────────────────────────────────────────────────────┤'),
    chalk.cyanBright('│ ') + ' Ingresa el número de WhatsApp del bot.',
    chalk.cyanBright('│ ') + ' Debe incluir el *código de país*, sin el símbolo +.',
    chalk.cyanBright('│ ') + chalk.gray(' Ejemplo: 50375638328  (El Salvador)'),
    chalk.cyanBright('│ ') + chalk.gray(' Ejemplo: 5215512345678 (México)'),
    chalk.cyanBright('╰──────────────────────────────────────────────────────╯'),
    ''
  ].join('\n')
  console.log(box)

  for (let attempt = 1; attempt <= config.pairing.maxNumberAttempts; attempt += 1) {
    const answer = await ask(chalk.bold.magenta('Número > '))
    const check = validatePairingNumber(answer)
    if (check.valid) return check.number
    log.warn(check.reason)
  }
  return ''
}

const ensureSessionDir = async () => {
  await fs.ensureDir(sessionPath())
  try {
    await fs.chmod(sessionPath(), 0o700)
  } catch {
    /* algunos hostings no permiten chmod, la sesión sigue siendo privada */
  }
}

const hasSession = async () => {
  try {
    const creds = await fs.readJSON(path.join(sessionPath(), 'creds.json'))
    return Boolean(creds?.registered && creds?.me?.id)
  } catch {
    return false
  }
}

const clearSession = async () => {
  await fs.remove(sessionPath()).catch(() => {})
  await ensureSessionDir()
}

/**
 * Permite generar un código nuevo presionando ENTER en la terminal,
 * sin renovarlo automáticamente (renovar invalida el código anterior).
 */
const hookCodeRefresh = () => {
  if (stdinHooked || !process.stdin.isTTY) return
  stdinHooked = true
  process.stdin.setEncoding('utf8')
  process.stdin.on('data', async () => {
    const socket = sock
    if (!socket || socket.__linked || !pairingNumber) return
    try {
      // Un segundo companion_hello en el mismo socket hace que WhatsApp
      // cierre la conexión (428). Para un código nuevo hay que reiniciar la
      // sesión completa.
      await requestCodeFromPanel()
    } catch (error) {
      log.warn(`No se pudo generar otro código: ${error.message}`)
    }
  })
}

/**
 * Vigila tmp/newcode: al tocar ese archivo se genera un código nuevo al
 * instante, sin reiniciar el bot. Sirve para pedir un código justo cuando
 * el usuario ya tiene abierta la pantalla de WhatsApp.
 */
let controlWatcher = null
let lastControlStamp = 0
const watchPairingControl = (socket) => {
  if (controlWatcher) clearInterval(controlWatcher)
  // Se ignora el estado actual del archivo: solo cuenta si se toca después.
  // Debe ser síncrono: si el intervalo corre antes de la promesa, se cree
  // que el archivo cambió y reinicia la sesión recién creada (error 428).
  try {
    lastControlStamp = fs.statSync(path.join('tmp', 'newcode')).mtimeMs
  } catch {
    lastControlStamp = 0
  }
  controlWatcher = setInterval(async () => {
    if (!socket || socket.__linked || !pairingNumber) return
    try {
      const stat = await fs.stat(path.join('tmp', 'newcode')).catch(() => null)
      if (!stat) return
      if (stat.mtimeMs === lastControlStamp) return
      lastControlStamp = stat.mtimeMs
      await requestCodeFromPanel()
    } catch (error) {
      log.warn(`No se pudo generar el código manual: ${error.message}`)
    }
  }, 1200)
  if (typeof controlWatcher.unref === 'function') controlWatcher.unref()
}

/**
 * Código pedido desde el panel web: se genera al instante para que el usuario
 * lo escriba dentro de la ventana de 60 segundos.
 */
const requestCodeFromPanel = async () => {
  if (sock?.__linked) throw new Error('El bot ya está vinculado.')
  if (restartingForCode) throw new Error('Ya se está generando un código. Espera unos segundos.')
  if (!pairingNumber) throw new Error('El número del bot no está configurado.')

  // Si el código actual todavía es válido, se devuelve ese mismo: reiniciar
  // la sesión ahora invalidaría el código que el usuario está escribiendo.
  if (currentCode && Date.now() - lastCodeAt < 55000) {
    log.info('Se reutiliza el código vigente: aún no ha caducado.')
    return { code: currentCode, at: lastCodeAt, number: pairingNumber }
  }

  const wait = cooldownRemaining()
  if (wait > 0) {
    throw new Error(
      `WhatsApp limitó las solicitudes de código. Espera ${formatCooldown(wait)} y vuelve a intentar.`
    )
  }

  restartingForCode = true
  try {
    if (pairingPanel) pairingPanel.setState({ code: null, generatedAt: 0 })

    const pending = new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        codeResolver = null
        reject(new Error('WhatsApp no devolvió un código. Reintenta en unos segundos.'))
      }, 45000)
      codeResolver = (data) => {
        clearTimeout(timer)
        codeResolver = null
        resolve(data)
      }
    })

    // Un código nuevo exige una sesión nueva: reutilizar el socket hace que
    // WhatsApp responda 428 y corte la conexión.
    if (sock) {
      try {
        sock.ev.removeAllListeners()
        sock.end(undefined)
      } catch {}
      sock = null
    }
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    reconnectAttempts = 0
    await clearSession()
    await sleep(700)
    await connect()

    return await pending
  } finally {
    restartingForCode = false
  }
}

// El comando .code puede pedir un código nuevo cuando el bot no está vinculado.
globalThis.__botcraftRequestCode = requestCodeFromPanel

const ensurePairingPanel = async () => {
  if (!pairingPanel) {
    pairingPanel = createPairingPanel({
      getState: () => ({ connected: Boolean(sock?.__linked && sock?.user?.id), number: pairingNumber }),
      requestCode: requestCodeFromPanel,
      onLog: (message) => log.info(`${message} (panel de vinculación)`)
    })
  }
  try {
    await pairingPanel.start(Number(process.env.PORT) || 3000)
  } catch (error) {
    log.warn(`Panel de vinculación no disponible: ${error.message}`)
  }
}

/**
 * PAIRING_STYLE=numeric usa un código de 8 dígitos (por defecto).
 * PAIRING_STYLE=default pide a Baileys el código de 8 caracteres estándar;
 * solo se usa para diagnóstico si WhatsApp rechazara los numéricos.
 */
const requestPairingCode = async (socket) => {
  if (socket.__pairingRequested) return
  socket.__pairingRequested = true

  if (!pairingNumber) pairingNumber = await askPhoneNumber()
  if (!pairingNumber) {
    log.error('No se recibió un número válido. El bot no puede vincularse sin número.')
    log.info('Reinicia con: BOT_NUMBER=50375638328 node index.js --pairing')
    return
  }

  const check = validatePairingNumber(pairingNumber)
  if (!check.valid) {
    log.error(check.reason)
    return
  }
  pairingNumber = check.number

  const wait = cooldownRemaining()
  if (wait > 0) {
    log.warn(
      `WhatsApp limitó las solicitudes de código. Espera ${formatCooldown(wait)} antes de pedir otro.`
    )
    if (pairingPanel) pairingPanel.setState({ code: null, generatedAt: 0 })
    return
  }

  const open = await waitForSocketOpen(socket, 15000)
  if (!open) log.warn('El socket de WhatsApp tardó en abrir, se intentará solicitar el código igualmente.')

  await sleep(config.pairing.requestDelayMs)

  const attempts = 3
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const code = generatePairingCode()
    if (!isEightDigitCode(code) || code.length !== PAIRING_CODE_LENGTH) {
      log.error(`Código generado inválido (${code}). Se esperaban ${PAIRING_CODE_LENGTH} dígitos.`)
      continue
    }
    try {
      lastPairingRequestAt = Date.now()
      const returned =
        process.env.PAIRING_STYLE === 'default'
          ? await socket.requestPairingCode(pairingNumber)
          : await socket.requestPairingCode(pairingNumber, code)
      const finalCode = String(returned || code)
      if (process.env.PAIRING_STYLE !== 'default' && !isEightDigitCode(finalCode)) {
        log.warn(`WhatsApp devolvió un código con formato inesperado: ${finalCode}`)
      }
      log.success(
        `Código de vinculación generado para +${pairingNumber} a las ${new Date().toLocaleTimeString('es-ES')}.`
      )
      pairingCodeBox(finalCode, pairingNumber)
      if (pairingPanel) {
        pairingPanel.setState({ code: finalCode, generatedAt: Date.now(), number: pairingNumber })
      }
      currentCode = finalCode
      lastCodeAt = Date.now()
      savePairingCode(finalCode, pairingNumber, lastCodeAt)
      writePairingState({ at: lastCodeAt, rateLimited: false })
      if (codeResolver) codeResolver({ code: finalCode, at: lastCodeAt, number: pairingNumber })
      log.warn('Este código caduca en ~60 segundos. Ingrésalo de inmediato.')
      log.info(
        'Ten abierta la pantalla WhatsApp > Dispositivos vinculados > Vincular con número > Vincular con número.'
      )
      log.muted('Si caduca, presiona ENTER aquí o toca tmp/newcode para generar otro código.')
      hookCodeRefresh()
      watchPairingControl(socket)
      return
    } catch (error) {
      log.warn(`Intento ${attempt}/${attempts} falló: ${error.message}`)
      if (attempt < attempts) await sleep(3000)
    }
  }

  log.error('WhatsApp rechazó la solicitud de código. Verifica el número (con código de país) e inténtalo de nuevo.')
  log.info('Si el problema continúa, reinicia el bot o usa: node index.js --reset')
}

const scheduleReconnect = (reason) => {
  if (stopping) return
  reconnectAttempts += 1
  if (reconnectAttempts > config.connection.maxReconnectAttempts) {
    log.error(`Se superó el límite de reconexiones (${config.connection.maxReconnectAttempts}).`)
    log.info('Revisa la conexión a Internet del hosting y reinicia el proceso.')
    return
  }
  const base = Math.min(reconnectAttempts * config.connection.reconnectDelayMs, 60000)
  // Pequeño jitter para no martillar a WhatsApp con reintentos exactamente
  // iguales y evitar bloqueos por ritmo (429).
  const jitter = Math.floor(Math.random() * 1000)
  const delay = base + jitter
  log.step(`Reconectando en ${Math.round(delay / 1000)}s — intento ${reconnectAttempts}/${config.connection.maxReconnectAttempts} (${reason})`)
  if (reconnectTimer) clearTimeout(reconnectTimer)
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null
    connect().catch((error) => log.error(`Reconexión fallida: ${error.message}`))
  }, delay)
}

/**
 * Watchdog: cierra el socket actual y abre una conexión limpia.
 */
const forceReconnect = async (reason) => {
  if (stopping) return
  log.warn(`Watchdog: ${reason}. Se abre una conexión nueva.`)
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
  reconnectAttempts = 0
  try {
    sock?.ev?.removeAllListeners?.()
    sock?.end?.(undefined)
  } catch {
    /* el socket ya estaba cerrado */
  }
  sock = null
  await sleep(500)
  await connect()
}

/**
 * Watchdog: reinicia el proceso para que el hosting lo levante de nuevo.
 * Si nadie va a levantarlo, solo reconecta el socket (mejor eso que morir).
 */
const restartProcess = async (reason) => {
  if (stopping) return
  if (!canHardRestart()) {
    log.warn(
      `Watchdog: ${reason}. No hay un supervisor que reinicie el proceso: se reconecta el socket.`
    )
    await forceReconnect(reason)
    return
  }
  log.error(`Watchdog: ${reason}. Reiniciando el proceso.`)
  stopping = true
  try {
    await db.flush()
  } catch {
    /* nada más que guardar */
  }
  await activity.flush()
  process.exit(1)
}

const startConnectionWatchdog = () => {
  startWatchdog({
    getState: () => ({
      connected: Boolean(sock?.__linked || sock?.user?.id),
      socketOpen: isSocketOpen(),
      lastOpenAt,
      lastPongAt,
      startedAt,
      connecting,
      stopping
    }),
    onPing: async () => {
      const socket = sock
      if (!socket) throw new Error('no hay socket')
      await socket.sendPresenceUpdate('available')
      lastPongAt = Date.now()
    },
    onReconnect: forceReconnect,
    onRestart: restartProcess
  })
}

// Si la cuenta de WhatsApp conserva un nombre viejo en el perfil, se cambia
// al nombre del bot al conectar.
const syncProfileName = async (me = {}) => {
  const current = String(me?.name || me?.verifiedName || '').trim()
  const wanted = String(config.botName || '').trim()
  if (!sock?.updateProfileName || !wanted || current === wanted) return false
  await sock.updateProfileName(wanted)
  log.success(`Nombre de perfil actualizado a ${wanted}`)
  return true
}

const onConnectionUpdate = async (update) => {
  const { connection, lastDisconnect, qr, isNewLogin } = update

  if (qr && loginMode === 'qr' && !(await hasSession())) {
    console.log('')
    log.info('Escanea este código QR desde WhatsApp > Dispositivos vinculados:')
    qrcode.generate(qr, { small: true })
    // Guarda también el QR como imagen para poder abrirlo o compartirlo.
    try {
      await fs.ensureDir('tmp')
      await QRCode.toFile(path.join('tmp', 'qr.png'), qr, { width: 512, margin: 2 })
      log.muted(`QR guardado en ./tmp/qr.png — ${new Date().toLocaleTimeString('es-ES')}`)
    } catch (error) {
      log.warn(`No se pudo guardar el QR como imagen: ${error.message}`)
    }
  }

  if (isNewLogin) log.info('Nuevo dispositivo vinculado correctamente.')

  if (connection === 'open') {
    reconnectAttempts = 0
    pairingAttempts = 0
    lastOpenAt = Date.now()
    lastPongAt = Date.now()
    if (sock) sock.__linked = true
    const me = sock?.user || {}
    const name = me.name || me.verifiedName || config.botName
    const number = String(me.id || '').split('@')[0].split(':')[0]
    activity.connection({ status: 'open', user: me.id, number })
    connectedBox(name, number)
    if (pairingPanel) {
      pairingPanel.setState({ connected: true, code: null })
      setTimeout(() => pairingPanel?.close(), 4000)
    }
    log.success(`Sesión activa y guardada en ./${config.sessionDir}`)
    log.muted(`Comandos: ${db.data?.stats?.commands || 0} | Uptime: ${getUptime()}`)
    syncProfileName(me).catch((error) => log.warn(`Nombre de perfil: ${error.message}`))
    applyDefaultPfp(sock)
      .then((applied) => applied && log.success('Foto de perfil de Cuervo Géminis aplicada'))
      .catch((error) => log.warn(`Foto de perfil: ${error.message}`))
    startSubs(sock).catch((error) => log.warn(`Subbots: ${error.message}`))
    startSpamScheduler()
    return
  }

  if (connection !== 'close') return

  const statusCode =
    lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.output?.payload?.statusCode
  const errorMessage = lastDisconnect?.error?.message || 'sin detalles'
  activity.connection({ status: 'close', code: statusCode, reason: errorMessage })
  disconnectedBox(`${statusCode || 'desconocido'} — ${errorMessage}`)

  // Si todavía no hay una sesión registrada, cualquier cierre es una
  // vinculación fallida: se descarta la sesión parcial y se empieza de cero
  // con claves nuevas. Reutilizar una sesión con un hello anterior provoca
  // rechazos del servidor ("comprueba que el número es correcto").
  if (!(await hasSession())) {
    pairingAttempts += 1
    if (sock) sock.__linked = false
    sock = null
    await clearSession()

    if (pairingAttempts >= config.pairing.maxAttempts) {
      log.error('Vinculación no completada. No se reintenta automáticamente.')
      const wait = cooldownRemaining()
      if (wait > 0) log.info(`WhatsApp limitó los intentos: espera ${formatCooldown(wait)}.`)
      log.info('Cuando pase ese tiempo, pulsa «Generar código nuevo» en el panel.')
      return
    }

    log.warn(
      `Vinculación no completada (${pairingAttempts}/${config.pairing.maxAttempts}). Se reinicia con una sesión limpia.`
    )
    scheduleReconnect('vinculación fallida')
    return
  }

  // 403 forbidden: WhatsApp rechaza la sesión guardada. Suele pasar cuando
  // el número queda restringido (por ejemplo, por agregar gente a grupos muy
  // seguido). La sesión vieja ya no sirve: se borra para pedir un código nuevo
  // y se deja de reintentar en bucle.
  if (statusCode === 403 || statusCode === DisconnectReason.forbidden) {
    log.error('WhatsApp rechazó la sesión (403 Connection Failure).')
    log.warn(
      'El número puede estar restringido temporalmente. Se borra la sesión guardada; pulsa «Generar código nuevo» en el panel para vincular otra vez.'
    )
    log.info(
      'Si el 403 vuelve a salir al vincular, espera unas horas antes de reintentar o usa otro número. Evita crear grupos o agregar miembros por un tiempo.'
    )
    if (sock) sock.__linked = false
    sock = null
    await clearSession()
    pairingNumber = ''
    reconnectAttempts = 0
    activity.connection({ status: 'forbidden', code: 403, reason: 'sesión rechazada por WhatsApp' })
    return
  }

  // "Connection Failure" llega con 401 pero NO significa que el usuario
  // cerró la sesión: es un corte durante la vinculación.
  if (statusCode === DisconnectReason.loggedOut && /connection failure/i.test(errorMessage)) {
    scheduleReconnect('corte durante la vinculación')
    return
  }

  if (statusCode === DisconnectReason.loggedOut) {
    log.warn('WhatsApp cerró la sesión (401). Se elimina la sesión guardada para vincular de nuevo.')
    sock = null
    await clearSession()
    pairingNumber = ''
    reconnectAttempts = 0
    log.info('Se pedirá un nuevo número y un nuevo código de 8 dígitos.')
    scheduleReconnect('sesión cerrada')
    return
  }

  if (statusCode === DisconnectReason.connectionReplaced) {
    log.error('Otra sesión abrió con esta cuenta. Cierra la otra sesión antes de iniciar el bot.')
    activity.connection({ status: 'replaced', code: statusCode, reason: 'otra sesión abrió con esta cuenta' })
    await db.flush()
    await activity.flush()
    process.exit(0)
  }

  if (statusCode === DisconnectReason.badSession) {
    log.warn('Sesión inválida (401/bad session). Se reinicia la vinculación.')
    sock = null
    await clearSession()
    pairingNumber = ''
    scheduleReconnect('sesión inválida')
    return
  }

  scheduleReconnect(statusCode ? `código ${statusCode}` : 'conexión cerrada')
}

export const connect = async () => {
  if (connecting || stopping) return
  connecting = true

  try {
    const { state, saveCreds } = await useMultiFileAuthState(sessionPath())
    const registered = Boolean(state.creds?.registered && state.creds?.me?.id)

    const versionInfo = await fetchLatestBaileysVersion().catch(() => null)
    const version = versionInfo?.version || [2, 3000, 1015901307]

    // Cachés que Baileys usa para no re-pedir claves y reintentar mensajes:
    // reducen cortes y mensajes que se pierden al reconectar.
    const msgRetryCounterCache = new NodeCache({ stdTTL: 0, checkperiod: 0 })
    const userDevicesCache = new NodeCache({ stdTTL: 0, checkperiod: 0 })

    sock = makeWASocket({
      version,
      logger: pino({ level: process.env.BAILEYS_LOG || 'silent' }),
      printQRInTerminal: false,
      browser: config.connection.browser,
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' }))
      },
      markOnlineOnConnect: config.connection.markOnlineOnConnect,
      syncFullHistory: config.connection.syncFullHistory,
      generateHighQualityLinkPreview: true,
      connectTimeoutMs: config.connection.connectTimeoutMs,
      qrTimeout: config.connection.qrTimeout,
      defaultQueryTimeoutMs: 30000,
      keepAliveIntervalMs: 30000,
      retryRequestDelayMs: 2000,
      msgRetryCounterCache,
      userDevicesCache,
      cachedGroupMetadata: (jid) => metadataCache.get(jid)?.data
    })

    hookRstc(sock)

    globalThis.__botcraft = {
      get sock() {
        return sock
      },
      config,
      db
    }

    sock.ev.on('creds.update', saveCreds)
    sock.ev.on('connection.update', onConnectionUpdate)

    // WhatsApp responde 429 cuando se piden demasiados códigos seguidos.
    sock.ws.on('CB:iq,type:error', (node) => {
      const error = (node.content || []).find((child) => child.tag === 'error')
      if (!error || error.attrs?.code !== '429') return
      // Solo es límite de códigos si justo acabamos de pedir uno; si no, es
      // otra acción (por ejemplo, consultar enlaces de grupos) la que se pasó
      // de ritmo y no se debe bloquear la vinculación.
      if (Date.now() - lastPairingRequestAt > 20000) {
        log.warn('WhatsApp limitó una solicitud (429 rate-overlimit). Se baja el ritmo.')
        return
      }
      writePairingState({ at: Date.now(), rateLimited: true })
      currentCode = null
      lastCodeAt = 0
      log.error('WhatsApp limitó las solicitudes de código (429 rate-overlimit).')
      log.info(
        `No pidas más códigos: espera ${formatCooldown(config.pairing.rateLimitCooldownMs)}.`
      )
      if (pairingPanel) pairingPanel.setState({ code: null, generatedAt: 0, message: 'rate-limited' })
    })
    if (!sock.chats) sock.chats = {}
    // Carga todos los chats que WhatsApp envía (historial) para que .leertodo
    // y las listas de chats incluyan privados, no solo grupos.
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
      // Cualquier mensaje entrante demuestra que el socket sigue vivo.
      lastPongAt = Date.now()
      handler(sock, upsert)
    })
    sock.ev.on('group-participants.update', (update) => handleGroupParticipants(sock, update))
    sock.ev.on('groups.update', (updates) => {
      for (const update of Array.isArray(updates) ? updates : [updates]) {
        handleGroupUpdate(sock, update).catch(() => {})
      }
    })

    if (registered) {
      log.info('Sesión válida encontrada. Conectando sin solicitar un nuevo código...')
    } else if (loginMode === 'qr') {
      log.info('Modo QR activo. Escanea el código que aparecerá en la consola.')
    } else {
      log.step('Vinculación mediante Pairing Code de 8 dígitos.')
      await ensurePairingPanel()
      await requestPairingCode(sock)
    }
  } catch (error) {
    log.error(`No se pudo iniciar la conexión: ${error.stack || error.message}`)
    scheduleReconnect('error de inicio')
  } finally {
    connecting = false
  }
}

const startMaintenance = () => {
  if (maintenanceTimer) clearInterval(maintenanceTimer)
  maintenanceTimer = setInterval(async () => {
    try {
      if (db.data) await db.write()
      await cleanTempMedia()
    } catch (error) {
      log.warn(`Mantenimiento: ${error.message}`)
    }
  }, 5 * 60 * 1000)
  if (typeof maintenanceTimer.unref === 'function') maintenanceTimer.unref()
}

const shutdown = async (signal) => {
  if (stopping) return
  stopping = true
  stopWatchdog()
  log.warn(`Recibido ${signal}. Cerrando ${config.botName}...`)
  activity.record('stop', { signal })
  activity.setStatus({ connected: false, stoppedAt: Date.now() })
  try {
    await db.flush()
  } catch {
    /* nada más que guardar */
  }
  await activity.flush()
  try {
    sock?.end?.(undefined)
  } catch {
    /* el socket ya estaba cerrado */
  }
  stopSubs()
  process.exit(0)
}

/**
 * Bloqueo de instancia única: dos procesos pidiendo código para el mismo
 * número anulan sus conexiones (428) y WhatsApp rechaza la vinculación.
 */
const acquireInstanceLock = () => {
  const lockPath = path.join('tmp', 'botcraft.pid')
  fs.ensureDirSync('tmp')
  try {
    const pid = Number(fs.readFileSync(lockPath, 'utf8').trim())
    if (pid && pid !== process.pid) {
      let alive = false
      try {
        process.kill(pid, 0)
        alive = true
      } catch (error) {
        if (error.code === 'EPERM') alive = true
        else if (error.code !== 'ESRCH') throw error
      }
      if (alive) {
        // En Linux se comprueba que el PID sea de verdad el bot; en reinicios
        // del contenedor el candado puede apuntar a otro proceso (PID reusado).
        let cmdline = ''
        let procExists = false
        try {
          cmdline = fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0/g, ' ').trim()
          procExists = true
        } catch {}
        const isBotProcess = !procExists || /(?:^|\s)(?:node|bun|tsx)\b[\s\S]*(?:index|main)\.js/i.test(cmdline)
        if (isBotProcess) {
          log.error(`Ya hay una instancia de ${config.botName} activa (PID ${pid}).`)
          log.info('Detenla antes de iniciar otra, o usa: kill ' + pid)
          process.exit(1)
        }
        log.warn(`Candado viejo (PID ${pid} no es el bot). Se reemplaza.`)
      }
    }
  } catch {}

  fs.writeFileSync(lockPath, String(process.pid))
  const release = () => {
    try {
      if (fs.readFileSync(lockPath, 'utf8').trim() === String(process.pid)) fs.removeSync(lockPath)
    } catch {}
  }
  process.on('exit', release)
  return release
}

export const startBot = async (argv = process.argv.slice(2)) => {
  const args = parseArgs(argv)
  acquireInstanceLock()

  if (args.help) {
    console.log(`
${config.botName} — ayuda de inicio

  node index.js                    Vincula con Pairing Code (8 dígitos) o usa la sesión guardada
  node index.js --pairing 5037...  Vincula indicando el número con código de país
  node index.js --qr               Vincula mostrando un código QR
  node index.js --reset            Elimina la sesión guardada y vuelve a vincular

Variables de entorno:
  BOT_NUMBER=50375638328   Número del bot (evita el prompt)
  OWNER_NUMBER=503...      Número(s) del propietario, separados por coma
  PREFIX=!#                Prefijos de comandos
  SESSION_DIR=session      Carpeta de la sesión
`)
    return
  }

  await ensureSessionDir()
  await initDatabase()
  applyPersistedSettings()

  banner()

  if (args.reset) {
    await clearSession()
    log.warn('Sesión eliminada correctamente. Se solicitará un nuevo código.')
  }

  loginMode = args.qr ? 'qr' : 'pairing'

  const loaded = await loadPlugins(path.resolve(config.pluginDir))
  if (loaded.errors.length) {
    log.warn(`${loaded.errors.length} plugin(s) con problemas. Revisa los mensajes anteriores.`)
  }
  watchPlugins(path.resolve(config.pluginDir))

  activity.setStatus({ startedAt, pid: process.pid, version: config.version })
  activity.record('boot', { plugins: loaded.loaded, commands: loaded.total })

  pairingNumber = normalizePairingNumber(args.number || config.pairing.number)
  if (pairingNumber) log.info(`Número configurado: +${pairingNumber}`)

  const linked = await hasSession()
  if (linked) {
    log.success('Sesión existente detectada: no se solicitará un código nuevo.')
  } else {
    log.step('No hay sesión guardada: se usará el Pairing Code de 8 dígitos.')
  }

  startMaintenance()
  startConnectionWatchdog()
  await connect()

  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('uncaughtException', async (error) => {
    log.error(`Excepción no controlada: ${error.stack || error.message}`)
    activity.error('proceso', error)
    if (!canHardRestart()) return
    try {
      await db.flush()
    } catch {
      /* la base de datos ya no responde */
    }
    await activity.flush()
    process.exit(1)
  })
  process.on('unhandledRejection', (error) => {
    log.error(`Promesa rechazada: ${error?.stack || error}`)
    activity.error('promesa rechazada', error)
  })

  return sock
}

export const getSocket = () => sock
export const isConnected = () => Boolean(sock?.user?.id)
export { sessionPath, hasSession, clearSession }
