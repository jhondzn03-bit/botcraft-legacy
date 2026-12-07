import config from '../../config.js'
import { randomInt } from '../../lib/functions.js'

const games = new Map()

export default {
  name: 'adivina',
  alias: ['guess'],
  category: 'juegos',
  desc: 'Adivina el número secreto entre 1 y 100',
  usage: 'adivina [1-100]',
  cooldown: 1,
  async run(m, { args }) {
    const current = games.get(m.chat)
    const guess = Number(args[0])

    if (!current) {
      games.set(m.chat, { number: randomInt(1, 101), attempts: 0 })
      return m.reply(
        `🎯 *ADIVINA EL NÚMERO — ${config.botName}*\n\nPensé un número entre *1* y *100*.\nTienes 8 intentos. Escribe: *#adivina 50*`
      )
    }

    if (current.attempts >= 8) {
      games.delete(m.chat)
      return m.reply(`⌛ Se acabaron los intentos. El número era *${current.number}*.`)
    }

    if (!Number.isInteger(guess) || guess < 1 || guess > 100) {
      return m.reply('✏️ Envía un número entre 1 y 100.')
    }

    current.attempts += 1

    if (guess === current.number) {
      games.delete(m.chat)
      return m.reply(`🎉 *¡Acertaste!* El número era *${current.number}*.\nIntentos usados: *${current.attempts}*`)
    }

    games.set(m.chat, current)
    return m.reply(
      `${guess < current.number ? '⬆️ Es *mayor*' : '⬇️ Es *menor*'} que ${guess}.\nIntentos: *${current.attempts}/8*`
    )
  }
}
