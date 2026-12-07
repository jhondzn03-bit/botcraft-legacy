import config from '../../config.js'
import { digitsOf, mentionText, resolveTargetJid } from '../../lib/functions.js'

const percent = (first, second) => {
  const key = [digitsOf(first), digitsOf(second)].sort().join('+')
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) % 1000
  return (hash % 101)
}

const bar = (value) => {
  const filled = Math.round(value / 10)
  return '█'.repeat(filled) + '░'.repeat(10 - filled)
}

export default {
  name: 'ship',
  alias: ['amor', 'pareja'],
  category: 'fun',
  desc: 'Calcula la compatibilidad entre dos personas',
  usage: 'ship @persona | ship @persona1 @persona2',
  cooldown: 3,
  async run(m, { text, metadata }) {
    const targets = m.mentionedJid?.length ? m.mentionedJid : []
    const first = targets[0] || m.sender
    const second = targets[1] || resolveTargetJid(m, text)

    if (!second) {
      return m.reply('💞 Menciona a alguien.\nEjemplo: *#ship @usuario* o *#ship @usuario1 @usuario2*')
    }

    const value = percent(first, second)
    const name = (jid) => mentionText(jid, metadata)
    const message =
      value >= 80
        ? '💍 ¡Pareja perfecta!'
        : value >= 50
          ? '💖 Hay química'
          : value >= 25
            ? '🙂 Puede funcionar'
            : '💔 Mejor como amigos'

    return m.reply(
      [
        `💞 *SHIP — ${config.botName}*`,
        '',
        `${name(first)} + ${name(second)}`,
        '',
        `${bar(value)} ${value}%`,
        message
      ].join('\n'),
      { mentions: [first, second] }
    )
  }
}
