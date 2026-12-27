import * as spam from '../../lib/spam.js'

// Se importa el módulo completo (namespace) para que el plugin cargue aunque
// el proceso siga con una versión vieja de lib/spam.js en memoria. Si las
// funciones nuevas existen se usan; si no, se usan los subcomandos ya
// cargados de `.spam` (enviar <id>).
const { handleSpam } = spam

const TIMERS_KEY = '__spamjuntasTimers'
const timers = () => {
  if (!globalThis[TIMERS_KEY]) globalThis[TIMERS_KEY] = new Map()
  return globalThis[TIMERS_KEY]
}
const botKey = (conn) => (conn?.__subbot ? String(conn.__subbot) : 'main')

const clearLegacyTimer = (conn) => {
  const key = botKey(conn)
  const timer = timers().get(key)
  if (timer) {
    clearInterval(timer)
    timers().delete(key)
  }
  return Boolean(timer)
}

const parseEvery = (input = '') => {
  const text = String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^cada\s+/, '')
    .replace(/^\+/, '')
  if (!text) return 0
  const match = text.match(/^(\d+)\s*(?:m|min|minutos?)?$/)
  if (!match) return null
  const minutes = Number(match[1])
  return minutes > 0 ? minutes : null
}

const legacyM = (out) => ({
  chat: '',
  sender: '',
  isGroup: false,
  react: async () => {},
  reply: async (text) => {
    out.push(String(text ?? ''))
    return undefined
  }
})

const callLegacy = async (conn, prefix, isOwner, sub, rest = '') => {
  const out = []
  await handleSpam(legacyM(out), {
    sub,
    rest,
    args: String(rest || '').split(/\s+/).filter(Boolean),
    conn,
    prefix,
    isOwner
  })
  return out.join('\n')
}

const legacySendAll = async (conn, prefix, isOwner) => {
  if (!conn) return { ok: false, reason: 'sin-bot' }
  const list = await callLegacy(conn, prefix, isOwner, 'campanas')
  const ids = [...new Set([...String(list).matchAll(/`(c_[a-z0-9]+)`/gi)].map((m) => m[1].toLowerCase()))]
  if (!ids.length) return { ok: false, reason: 'sin-campanas' }
  for (const id of ids) {
    const res = await callLegacy(conn, prefix, isOwner, 'enviar', id)
    if (/env[ií]os est[aá]n detenidos|env[ií]os son detenidos|detenidos\./i.test(res)) {
      return { ok: false, reason: 'pausado' }
    }
    if (/no hay grupos autorizados/i.test(res)) return { ok: false, reason: 'sin-grupos' }
  }
  return { ok: true, campaigns: ids.length }
}

const startLegacyTimer = (conn, prefix, isOwner, minutes) => {
  const key = botKey(conn)
  clearLegacyTimer(conn)
  const timer = setInterval(() => {
    const live = key === 'main' ? globalThis.__botcraft?.sock || conn : conn
    legacySendAll(live, prefix, isOwner).catch((error) =>
      console.error(`[spamjuntas ${key}]:`, error.message)
    )
  }, minutes * 60000)
  if (typeof timer.unref === 'function') timer.unref()
  timers().set(key, timer)
}

const reasonReply = (reason) => {
  if (reason === 'pausado') return '🛑 Los envíos están detenidos. Usa `.spam reanudar` primero.'
  if (reason === 'sin-campanas') return '⚠️ No hay campañas guardadas todavía.'
  if (reason === 'sin-grupos') return '⚠️ No hay grupos autorizados.'
  return '⚠️ No hay conexión con WhatsApp.'
}

export default {
  name: 'spamjuntas',
  alias: ['spamtodas', 'spamcampanas', 'spammandartodas', 'spamall'],
  category: 'owner',
  desc: 'Envía todas las campañas juntas, sin esperar el enfriamiento, y repite cada cierto tiempo',
  usage: 'spamjuntas [15m] | parar',
  owner: true,
  cooldown: 3,
  async run(m, { args, text = '', conn, prefix = '.', isOwner }) {
    const first = String(args[0] || '').toLowerCase()

    if (['parar', 'stop', 'off', 'cancelar'].includes(first)) {
      const legacyStopped = clearLegacyTimer(conn)
      let removed = 0
      if (typeof spam.stopAllCampaigns === 'function') {
        removed = await spam.stopAllCampaigns(conn).catch(() => 0)
      }
      return m.reply(
        removed || legacyStopped
          ? `🛑 Envío de todas las campañas detenido.\n\n▸ Programaciones quitadas: *${removed || 1}*`
          : 'ℹ️ No hay envío de todas las campañas activo.'
      )
    }

    const raw = String(args.join(' ') || text || '').trim()
    const once = ['ya', 'ahora', 'una', 'vez', 'una-vez'].includes(first)
    const minutes = raw && !once ? parseEvery(raw) : 0
    if (minutes === null) {
      return m.reply(
        [
          '⚠️ Tiempo inválido.',
          '',
          '▸ `.spamjuntas` — envía todas una vez ahora',
          '▸ `.spamjuntas 15m` — envía todas y repite cada 15 minutos',
          '▸ `.spamjuntas parar` — detiene la repetición'
        ].join('\n')
      )
    }

    if (typeof spam.sendAllCampaigns === 'function') {
      clearLegacyTimer(conn)
      try {
        spam.startSpamScheduler?.()
      } catch {
        /* el scheduler no debe romper el comando */
      }
      const result = await spam.sendAllCampaigns(conn, minutes)
      if (!result.ok) return m.reply(reasonReply(result.reason))
      return m.reply(
        [
          '✅ Todas las campañas se envían juntas.',
          '',
          `📨 Campañas: *${result.campaigns}*`,
          `👥 Grupos: *${result.groups}*`,
          ...(result.minutes ? [`🔁 Repetición: cada *${result.minutes}* min`] : []),
          '⚡ Sin esperar el enfriamiento.',
          '',
          result.minutes
            ? 'Primer envío: ya mismo.\n▸ `.spamjuntas parar` para detenerlo.'
            : '▸ `.spamjuntas 15m` para repetirlo.'
        ].join('\n')
      )
    }

    // Camino compatible: el proceso aún tiene en memoria la versión anterior
    // de lib/spam.js. Se usan los subcomandos ya cargados de `.spam`.
    clearLegacyTimer(conn)
    try {
      spam.startSpamScheduler?.()
    } catch {
      /* el scheduler no debe romper el comando */
    }
    const result = await legacySendAll(conn, prefix, isOwner)
    if (!result.ok) return m.reply(reasonReply(result.reason))
    if (minutes > 0) startLegacyTimer(conn, prefix, isOwner, minutes)
    return m.reply(
      [
        '✅ Todas las campañas se envían juntas.',
        '',
        `📨 Campañas: *${result.campaigns}*`,
        ...(minutes > 0 ? [`🔁 Repetición: cada *${minutes}* min`] : []),
        '⚡ Envío inmediato.',
        '',
        minutes > 0
          ? 'Primer envío: ya mismo.\n▸ `.spamjuntas parar` para detenerlo.'
          : '▸ `.spamjuntas 15m` para repetirlo.'
      ].join('\n')
    )
  }
}
