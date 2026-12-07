import config from '../../config.js'
import { displayName, formatNumber } from '../../lib/functions.js'

const level = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 10)) + 1
const xpToNext = (xp) => {
  const current = level(xp)
  return Math.max(0, current ** 2 * 10 - xp)
}

export default {
  name: 'perfil',
  alias: ['profile', 'yo', 'nivel'],
  category: 'fun',
  desc: 'Muestra tu perfil, nivel y experiencia',
  usage: 'perfil [@usuario]',
  cooldown: 3,
  async run(m, { conn, db, metadata }) {
    const target = m.mentionedJid?.[0] || m.sender
    const user = db.user(target)
    const usuario = displayName(target, metadata)
    const xp = Number(user.xp || 0)
    const progress = Math.min(10, Math.round((xp % 100) / 10))
    return m.reply(
      [
        `╭${'═'.repeat(22)}╮`,
        `┃  ${config.headerEmoji}  *${config.botName}*`,
        `╰${'═'.repeat(22)}╯`,
        '',
        `👤 *Usuario*: @${usuario}`,
        `⭐ *Nivel*: ${level(xp)}`,
        `✨ *XP*: ${formatNumber(xp)}`,
        `📈 *Siguiente nivel*: faltan ${formatNumber(xpToNext(xp))} XP`,
        `▰${'▰'.repeat(progress)}${'▱'.repeat(10 - progress)}▰`,
        `⚠️ *Advertencias*: ${Number(user.warns || 0)}`,
        `🚫 *Bloqueado*: ${user.banned ? 'sí' : 'no'}`
      ].join('\n'),
      { mentions: [target] }
    )
  }
}
