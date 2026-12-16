import config from '../../config.js'
import activity from '../../lib/activity.js'
import { splitMessage } from '../../lib/menu.js'

const ICONS = {
  boot: '🚀',
  stop: '🛑',
  message: '📥',
  command: '⚙️',
  connection: '🔌',
  error: '✖',
  watchdog: '🐕'
}

const STATUS_TEXT = {
  ok: '✅',
  error: '❌',
  bloqueado: '🚫',
  cooldown: '⏳',
  desconocido: '❓'
}

const clock = (ts) =>
  ts ? new Date(ts).toLocaleTimeString('es-ES', { hour12: false }) : '--:--:--'

const clean = (value, limit = 48) => {
  const text = String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length > limit ? `${text.slice(0, limit)}…` : text
}

const eventLine = (entry) => {
  const icon = ICONS[entry.type] || '•'
  const time = clock(entry.ts)
  switch (entry.type) {
    case 'message':
      return `${icon} ${time} ${entry.isGroup ? 'grupo' : 'privado'} · +${entry.sender || '?'} · ${
        entry.body ? `"${clean(entry.body)}"` : entry.kind || 'sin texto'
      }`
    case 'command':
      return `${icon} ${time} ${STATUS_TEXT[entry.status] || '•'} *${entry.command}* · ${
        entry.status
      }${entry.ms ? ` · ${entry.ms}ms` : ''}${
        entry.reason ? ` · ${clean(entry.reason, 40)}` : ''
      }${entry.error ? ` · ${clean(entry.error, 40)}` : ''}`
    case 'connection':
      return `${icon} ${time} ${entry.status}${entry.code ? ` · código ${entry.code}` : ''}${
        entry.reason ? ` · ${clean(entry.reason, 60)}` : ''
      }`
    case 'error':
      return `${icon} ${time} ${clean(entry.source, 30)} · ${clean(entry.error, 80)}`
    case 'watchdog':
      return `${icon} ${time} ${entry.action}${entry.reason ? ` · ${clean(entry.reason, 60)}` : ''}`
    case 'boot':
      return `${icon} ${time} arranque · ${entry.plugins || 0} plugins · ${
        entry.commands || 0
      } comandos`
    case 'stop':
      return `${icon} ${time} cierre · ${entry.signal || 'sin señal'}`
    default:
      return `${icon} ${time} ${clean(entry.type)}`
  }
}

const uptimeText = () => {
  const seconds = Math.floor(process.uptime())
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const parts = []
  if (days) parts.push(`${days}d`)
  parts.push(`${hours}h`)
  parts.push(`${minutes}m`)
  return parts.join(' ')
}

const connectionText = (status) => {
  if (status.connected) {
    return `✅ activa desde las ${clock(status.lastOpenAt)}`
  }
  if (status.lastClose) {
    const code = status.lastClose.code ? `código ${status.lastClose.code} · ` : ''
    return `❌ caída a las ${clock(status.lastCloseAt)} · ${code}${clean(
      status.lastClose.reason,
      50
    )}`
  }
  return '⚪ sin conexión registrada'
}

const buildReport = (mode, limit) => {
  const summary = activity.summary()
  const status = summary.status || {}
  const watchdog = status.watchdog || {}
  const type = mode === 'todos' ? null : mode
  const events = activity.recent(limit, type)

  const lines = [
    `🩺 *REGISTRO DE ACTIVIDAD*`,
    ``,
    `⏱️ Encendido : *${uptimeText()}*`,
    `🔌 Conexión  : ${connectionText(status)}`,
    `📥 Mensajes  : *${summary.counts.message || 0}* · ⚙️ Comandos: *${
      summary.counts.command || 0
    }*`,
    `✖ Errores    : *${summary.counts.error || 0}* · 🐕 Watchdog: *${
      watchdog.reconnects || 0
    }* reconexiones · *${watchdog.restarts || 0}* reinicios`,
    `🗂️ Archivo   : data/logs/activity.log`,
    ``
  ]

  const title = {
    error: 'ÚLTIMOS ERRORES',
    command: 'ÚLTIMOS COMANDOS',
    connection: 'CAMBIOS DE CONEXIÓN',
    watchdog: 'ACTUACIONES DEL WATCHDOG'
  }[mode]

  lines.push(
    `📋 *${title || (events.length ? `ÚLTIMOS ${events.length} EVENTOS` : 'ÚLTIMOS EVENTOS')}*`
  )
  if (!events.length) {
    lines.push(`_(sin eventos todavía)_`)
  } else {
    lines.push(...events.map(eventLine))
  }

  lines.push(
    ``,
    `▸ *${config.prefix[0]}actividad 40* — más eventos`,
    `▸ *${config.prefix[0]}actividad errores* — solo fallos`,
    `_Hora del servidor. Incluye los últimos 400 eventos, también los de antes del reinicio._`
  )
  return lines.join('\n')
}

export default {
  name: 'actividad',
  alias: ['logs', 'registro'],
  category: 'owner',
  desc: 'Muestra los últimos mensajes, comandos, errores y caídas del bot',
  usage: 'actividad [n] | actividad errores | actividad comandos | actividad conexion',
  owner: true,
  cooldown: 3,
  async run(m, { text }) {
    const args = String(text || '')
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)

    let mode = 'todos'
    let limit = 15
    for (const arg of args) {
      if (arg === 'errores' || arg === 'error') mode = 'error'
      else if (arg === 'comandos' || arg === 'commands') mode = 'command'
      else if (arg === 'conexion' || arg === 'conexión' || arg === 'caidas') mode = 'connection'
      else if (arg === 'watchdog') mode = 'watchdog'
      else if (/^\d+$/.test(arg)) limit = Math.min(Math.max(Number(arg), 1), 60)
    }

    const report = buildReport(mode, limit)
    for (const part of splitMessage(report)) {
      await m.reply(part)
    }
  }
}
