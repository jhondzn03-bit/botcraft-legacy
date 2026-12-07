import config from '../../config.js'
import { resolveTargetJid } from '../../lib/functions.js'

const score = (text) => {
  let hash = 0
  for (const char of String(text).toLowerCase()) hash = (hash * 33 + char.charCodeAt(0)) % 1000
  return hash % 101
}

export default {
  name: 'rate',
  alias: ['valorar', 'puntaje'],
  category: 'fun',
  desc: 'Puntúa algo o a alguien del 0 al 100',
  usage: 'rate <texto|@usuario>',
  cooldown: 3,
  async run(m, { text }) {
    const target = m.mentionedJid?.[0]
    const subject = target ? `+${String(target).split('@')[0]}` : text
    if (!subject) return m.reply('⭐ Escribe qué quieres puntuar.\nEjemplo: *#rate mi grupo*')
    const value = score(subject)
    const label = value >= 90 ? '🏆 Legendario' : value >= 70 ? '🔥 Excelente' : value >= 40 ? '👍 Normal' : '💀 Mejorable'
    return m.reply(
      `⭐ *${config.botName}* — Puntuación\n\n📌 ${subject}\n📊 *${value}/100*\n${label}`,
      target ? { mentions: [target] } : {}
    )
  }
}
