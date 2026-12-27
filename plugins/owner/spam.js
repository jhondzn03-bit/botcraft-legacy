import fs from 'fs'
import path from 'path'
import { handleSpam, startSpamScheduler } from '../../lib/spam.js'

/** Separa el subcomando y el resto conservando saltos de línea y espacios. */
const parseRest = (body = '', prefix = '') => {
  let text = String(body || '').trim()
  if (prefix && text.startsWith(prefix)) text = text.slice(prefix.length)
  else if (/^[!/.#]/.test(text)) text = text.slice(1)
  text = text.trim()
  const afterCmd = text.replace(/^\S+\s*/, '')
  const match = afterCmd.match(/^(\S+)(?:\s+([\s\S]*))?$/)
  const tail = match?.[2] || ''
  return {
    sub: match?.[1] || '',
    rest: tail.replace(/^\s+/, ''),
    args: tail.split(/\s+/).filter(Boolean)
  }
}

const COMBO_TEXT = [
  '𓆩 🐦‍⬛ 𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐄𝐒𝐏𝐄𝐂𝐈𝐀𝐋𝐄𝐒 𝐂𝐔𝐄𝐑𝐕𝐎 🖤',
  '',
  '꒰ঌ 💎 ໒꒱ 𝐂𝐎𝐌𝐁𝐎𝐒 𝐃𝐈𝐒𝐏𝐎𝐍𝐈𝐁𝐋𝐄𝐒',
  '',
  '✦ 𝐂𝐨𝐦𝐛𝐨 𝟏 — 𝟏 𝐬𝐞𝐦𝐚𝐧𝐚 + 𝟏 𝐞𝐱𝐭𝐫𝐚',
  '✦ 𝐂𝐨𝐦𝐛𝐨 𝟐 — 𝟐 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟏 𝐞𝐱𝐭𝐫𝐚',
  '✦ 𝐂𝐨𝐦𝐛𝐨 𝟑 — 𝟑 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬',
  '✦ 𝐂𝐨𝐦𝐛𝐨 𝟒 — 𝟒 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟐 𝐞𝐱𝐭𝐫𝐚𝐬',
  '✦ 𝐂𝐨𝐦𝐛𝐨 𝟓 — 𝟓 𝐬𝐞𝐦𝐚𝐧𝐚𝐬 + 𝟑 𝐞𝐱𝐭𝐫𝐚𝐬',
  '',
  '𓆩⚡𓆪 𝐂𝐎𝐌𝐁𝐎𝐒 𝐏𝐑𝐄𝐌𝐈𝐔𝐌',
  '',
  '✦ 𝐁𝐀́𝐒𝐈𝐂𝐎 🖤',
  '✦ 𝐒𝐈𝐋𝐕𝐄𝐑 🌐',
  '✦ 𝐆𝐎𝐋𝐃 💎',
  '✦ 𝐏𝐋𝐀𝐓𝐈𝐍𝐔𝐌 👑',
  '✦ 𝐁𝐋𝐀𝐂𝐊 𝐄𝐃𝐈𝐓𝐈𝐎𝐍 🐦‍⬛',
  '',
  '꒰ঌ 🖤 ໒꒱ 𝐁𝐄𝐍𝐄𝐅𝐈𝐂𝐈𝐎𝐒',
  '',
  '✦ 𝐀𝐥𝐜𝐚𝐧𝐜𝐞 𝐝𝐞 +𝟐𝟗𝟎 𝐠𝐫𝐮𝐩𝐨𝐬',
  '✦ 𝐃𝐢𝐟𝐞𝐫𝐞𝐧𝐭𝐞𝐬 𝐩𝐥𝐚𝐧𝐞𝐬 𝐝𝐢𝐬𝐩𝐨𝐧𝐢𝐛𝐥𝐞𝐬',
  '✦ 𝐀𝐭𝐞𝐧𝐜𝐢𝐨́𝐧 𝐩𝐨𝐫 𝐃𝐌',
  '✦ 𝐒𝐞𝐫𝐯𝐢𝐜𝐢𝐨 𝐞𝐟𝐢𝐜𝐢𝐞𝐧𝐭𝐞',
  '',
  '𓆩 🐦‍⬛ 𓆪 ¡𝐄𝐋𝐈𝐆𝐄 𝐓𝐔 𝐂𝐎𝐌𝐁𝐎 𝐅𝐀𝐕𝐎𝐑𝐈𝐓𝐎! 🖤',
  '',
  '+ 𝐈𝐍𝐅𝐎 𝐀𝐋 𝐃𝐌 𝐀𝐃𝐌𝐈𝐍'
].join('\n')

// m falso para usar las funciones internas sin enviar mensajes al usuario.
const silentM = (out) => ({
  chat: '',
  sender: '',
  isGroup: false,
  react: async () => {},
  reply: async (text) => {
    out.push(String(text ?? ''))
    return undefined
  }
})

/**
 * Crea la campaña COMBOS DE SPAM CUERVO en subbots usando la API pública
 * del módulo de spam ya cargado (sirve aunque el núcleo no se haya recargado).
 */
const seedCombos = async (ctx) => {
  const conn = ctx?.conn
  if (!conn?.__subbot) return
  const prefix = ctx.prefix || '.'
  const call = async (sub, rest = '') => {
    const out = []
    await handleSpam(silentM(out), {
      sub,
      rest,
      args: String(rest || '').split(/\s+/).filter(Boolean),
      conn,
      prefix,
      isOwner: true
    })
    return out.join('\n')
  }
  const current = await call('campanas')
  if (/combos de spam cuervo/i.test(current)) return
  const created = await call('msg', COMBO_TEXT)
  const id = (created.match(/ID:\s*`?([a-z0-9_]+)`?/i) || [])[1]
  if (!id) return
  await call('guardar', `${id} COMBOS DE SPAM CUERVO`)
}

// Si hay supervisor (watchdog/PM2) y el núcleo cargado es más viejo que el
// archivo actualizado, se reinicia solo para aplicar el código nuevo.
const shouldRestartStale = () => {
  try {
    const startedAt = Date.now() - Math.round(process.uptime() * 1000)
    const mtime = fs.statSync(new URL('../../lib/spam.js', import.meta.url)).mtimeMs
    if (mtime <= startedAt + 1500) return false
    if (process.env.pm_id || process.env.PM2_HOME) return true
    const marker = path.join(process.cwd(), 'tmp', 'watchdog.active')
    const pid = Number(String(fs.readFileSync(marker, 'utf8')).trim())
    if (!pid) return false
    try {
      process.kill(pid, 0)
      return true
    } catch {
      return false
    }
  } catch {
    return false
  }
}

export default {
  name: 'spam',
  alias: ['spamsparky', 'sparky', 'maxiklean'],
  category: 'owner',
  desc: 'Anuncios y campañas para grupos autorizados',
  usage: 'spam ayuda',
  owner: true,
  cooldown: 2,
  async run(m, ctx) {
    startSpamScheduler()
    try {
      await seedCombos(ctx)
    } catch {
      /* el seed no debe romper el comando */
    }
    if (shouldRestartStale()) {
      setTimeout(() => process.exit(1), 4000)
    }
    const { sub, rest, args } = parseRest(m.body, ctx.prefix)
    return handleSpam(m, {
      sub,
      rest,
      args,
      conn: ctx.conn,
      prefix: ctx.prefix,
      isOwner: ctx.isOwner
    })
  }
}
