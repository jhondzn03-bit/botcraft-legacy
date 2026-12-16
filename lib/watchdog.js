/**
 * BOTCRAFT LEGACY — Watchdog
 *
 * Vigila la conexión de WhatsApp y reinicia lo que haga falta cuando el bot
 * deja de responder:
 *
 *  1. Si el socket está conectado pero no responde (ping sin respuesta), lo
 *     reconecta.
 *  2. Si el socket está cerrado y la reconexión normal no lo levanta, fuerza
 *     una conexión nueva.
 *  3. Si pasan varios minutos sin conexión (o se agotan las reconexiones),
 *     reinicia el proceso para que el hosting lo levante de nuevo (PM2,
 *     systemd, Docker o `scripts/watchdog.sh`).
 *
 * La decisión vive en `evaluateHealth`, una función pura y fácil de probar.
 */
import config from '../config.js'
import { log } from './print.js'
import activity from './activity.js'

export const DEFAULT_WATCHDOG = {
  intervalMs: 30 * 1000,
  pingEveryMs: 2 * 60 * 1000,
  pongTimeoutMs: 5 * 60 * 1000,
  disconnectGraceMs: 90 * 1000,
  offlineRestartMs: 10 * 60 * 1000,
  maxReconnects: 8
}

export const WATCHDOG_ACTIONS = ['ok', 'ping', 'reconnect', 'restart', 'idle']

/**
 * Decide qué hacer con el estado actual de la conexión.
 *
 * state: { now, connected, socketOpen, lastOpenAt, lastPongAt, startedAt,
 *          connecting, stopping }
 */
export const evaluateHealth = (state = {}, options = {}) => {
  const settings = { ...DEFAULT_WATCHDOG, ...options }
  const now = Number(state.now || Date.now())

  if (state.stopping) return { action: 'idle', reason: 'el bot se está cerrando' }
  if (state.connecting) return { action: 'idle', reason: 'conexión en curso' }

  const startedAt = Number(state.startedAt || now)
  const lastOpenAt = Number(state.lastOpenAt || 0)
  const lastPongAt = Number(state.lastPongAt || lastOpenAt || startedAt)

  if (state.connected) {
    const silentFor = now - lastPongAt
    if (silentFor > settings.pongTimeoutMs) {
      return {
        action: 'reconnect',
        reason: `el socket no responde desde hace ${Math.round(silentFor / 1000)}s`
      }
    }
    if (silentFor > settings.pingEveryMs) {
      return { action: 'ping', reason: 'ping de control' }
    }
    return { action: 'ok', reason: '' }
  }

  const offlineFor = now - (lastOpenAt || startedAt)
  if (offlineFor > settings.offlineRestartMs) {
    return {
      action: 'restart',
      reason: `sin conexión desde hace ${Math.round(offlineFor / 60000)} min`
    }
  }
  if (state.socketOpen === false && offlineFor > settings.disconnectGraceMs) {
    return {
      action: 'reconnect',
      reason: `socket cerrado desde hace ${Math.round(offlineFor / 1000)}s`
    }
  }
  return { action: 'idle', reason: 'esperando reconexión' }
}

let current = null
let lastResult = { action: 'idle', reason: 'watchdog detenido', at: 0 }

/**
 * Arranca el vigilante. Los callbacks los implementa main.js.
 */
export const startWatchdog = ({
  getState = () => ({}),
  onPing = async () => {},
  onReconnect = async () => {},
  onRestart = async () => {},
  options = {}
} = {}) => {
  stopWatchdog()
  if (!config.watchdog?.enabled) {
    log.info('Watchdog desactivado (WATCHDOG=0).')
    return null
  }

  const settings = {
    ...DEFAULT_WATCHDOG,
    intervalMs: config.watchdog.intervalMs,
    pingEveryMs: config.watchdog.pingEveryMs,
    pongTimeoutMs: config.watchdog.pongTimeoutMs,
    disconnectGraceMs: config.watchdog.disconnectGraceMs,
    offlineRestartMs: config.watchdog.offlineRestartMs,
    maxReconnects: config.watchdog.maxReconnects,
    ...options
  }

  let busy = false
  let failures = 0

  const tick = async () => {
    if (busy) return
    busy = true
    try {
      let state = {}
      try {
        state = getState() || {}
      } catch (error) {
        activity.error('watchdog:estado', error)
      }

      const health = evaluateHealth({ ...state, now: Date.now() }, settings)
      lastResult = { ...health, at: Date.now() }

      if (health.action === 'ok' || health.action === 'idle') {
        if (health.action === 'ok') failures = 0
        return
      }

      if (health.action === 'ping') {
        try {
          await onPing()
        } catch (error) {
          activity.error('watchdog:ping', error)
          lastResult = { action: 'reconnect', reason: `el ping falló: ${error.message}`, at: Date.now() }
        }
        if (lastResult.action !== 'reconnect') return
      }

      activity.watchdog(lastResult.action, lastResult.reason)

      if (lastResult.action === 'reconnect') {
        failures += 1
        if (failures > settings.maxReconnects) {
          log.error(
            `Watchdog: ${failures} reconexiones sin éxito (${lastResult.reason}). Se reinicia el proceso.`
          )
          activity.watchdog('restart', `${failures} reconexiones fallidas`)
          lastResult = { action: 'restart', reason: 'reconexiones agotadas', at: Date.now() }
          await onRestart(lastResult.reason)
          return
        }
        log.warn(`Watchdog: ${lastResult.reason}. Reconectando (${failures}/${settings.maxReconnects}).`)
        await onReconnect(lastResult.reason)
        return
      }

      log.error(`Watchdog: ${lastResult.reason}. Reiniciando el proceso.`)
      await onRestart(lastResult.reason)
    } catch (error) {
      activity.error('watchdog', error)
    } finally {
      busy = false
    }
  }

  const timer = setInterval(tick, settings.intervalMs)
  if (typeof timer.unref === 'function') timer.unref()

  current = { timer, tick, settings }
  log.success(
    `Watchdog activo (cada ${Math.round(settings.intervalMs / 1000)}s, reinicio tras ${Math.round(
      settings.offlineRestartMs / 60000
    )} min sin conexión).`
  )
  activity.record('watchdog', { action: 'start', reason: 'vigilante iniciado', settings })
  return current
}

export const stopWatchdog = () => {
  if (!current) return
  clearInterval(current.timer)
  current = null
  log.muted('Watchdog detenido.')
}

export const watchdogStatus = () => ({
  running: Boolean(current),
  last: lastResult,
  settings: current?.settings || { ...DEFAULT_WATCHDOG, ...config.watchdog }
})
