import config from '../../config.js'

const RIDDLES = [
  { q: 'Tengo agujas pero no puntadas. ¿Qué soy?', a: ['reloj', 'el reloj'] },
  { q: 'Cuanto más grande, menos se ve. ¿Qué es?', a: ['oscuridad', 'la oscuridad'] },
  { q: 'Siempre va y viene pero nunca se mueve del mismo lugar. ¿Qué es?', a: ['puerta', 'la puerta'] },
  { q: 'Tiene dientes pero no muerde. ¿Qué es?', a: ['peine', 'el peine', 'tenedor'] },
  { q: 'Vuelo sin alas y lloro sin ojos. ¿Qué soy?', a: ['nube', 'la nube', 'nubes'] },
  { q: 'Cuanto más quitas, más grande es. ¿Qué es?', a: ['hoyo', 'el hoyo', 'agujero'] },
  { q: 'Te sigue a todas partes pero no puedes agarrarlo. ¿Qué es?', a: ['sombra', 'la sombra'] },
  { q: 'Habla todos los idiomas pero no tiene boca. ¿Qué es?', a: ['eco', 'el eco'] }
]

const active = new Map()
const normalize = (text = '') =>
  String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .trim()

export default {
  name: 'acertijo',
  alias: ['adivinanza'],
  category: 'juegos',
  desc: 'Resuelve acertijos y gana XP',
  usage: 'acertijo | acertijo <respuesta>',
  cooldown: 2,
  async run(m, { text }) {
    const current = active.get(m.chat)

    if (text && current) {
      if (Date.now() > current.expires) {
        active.delete(m.chat)
        return m.reply(`⌛ Tiempo agotado. La respuesta era *${current.riddle.a[0]}*.`)
      }
      const guess = normalize(text)
      const correct = current.riddle.a.some((answer) => normalize(answer) === guess)
      active.delete(m.chat)
      return m.reply(
        correct
          ? `✅ *¡Correcto!* +20 XP\n\n— ${config.botName}`
          : `❌ *Incorrecto.* La respuesta era *${current.riddle.a[0]}*.\n\n— ${config.botName}`
      )
    }

    if (text && !current) return m.reply('❓ No hay un acertijo activo. Usa *#acertijo* para empezar.')

    const riddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)]
    active.set(m.chat, { riddle, expires: Date.now() + 90000 })
    return m.reply(
      [
        `🧩 *ACERTIJO — ${config.botName}*`,
        '',
        riddle.q,
        '',
        '⏱️ Tienes 90 segundos. Responde: *#acertijo tu respuesta*'
      ].join('\n')
    )
  }
}
