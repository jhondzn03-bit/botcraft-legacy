import { randomInt } from '../../lib/functions.js'
import { diceFace } from '../../lib/image.js'
import { createSticker } from '../../lib/sticker.js'

const BOX = '━'.repeat(24)
const DICE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

const render = (rolls, faces, total) => {
  const symbols = faces === 6 ? rolls.map((value) => DICE[value - 1]).join(' ') : rolls.map((v) => `\`${v}\``).join(' + ')
  return [
    `╭${BOX}╮`,
    '┃ 🎲 *CUERVO GÉMINIS BOT ♊* · DADOS DE CUERVO GÉMINIS',
    `╰${BOX}╯`,
    '',
    `🎯 *Tirada*: ${rolls.length} ${rolls.length === 1 ? 'dado' : 'dados'} de ${faces} caras`,
    `🎲 *Resultado*: ${symbols}`,
    `➕ *Total*: ${total}`,
    '',
    total === faces * rolls.length
      ? '💥 ¡Tirada máxima!'
      : rolls.length === 1 && rolls[0] === 1
        ? '😅 Un uno... otra vez será.'
        : '🍀 Suerte echada.'
  ].join('\n')
}

export default {
  name: 'dado',
  alias: ['dice', 'dados'],
  category: 'juegos',
  desc: 'Lanza uno o varios dados y manda el dado como sticker',
  usage: 'dado [cantidad] [caras]',
  cooldown: 3,
  async run(m, { args, conn }) {
    const count = Math.min(Math.max(Number(args[0]) || 1, 1), 10)
    const faces = Math.min(Math.max(Number(args[1]) || 6, 2), 100)
    const rolls = Array.from({ length: count }, () => randomInt(1, faces + 1))
    const total = rolls.reduce((sum, value) => sum + value, 0)
    const simple = count === 1 && faces === 6

    // Como en la referencia: una tirada normal (.dado) envía solo el sticker.
    if (!simple) await m.reply(render(rolls, faces, total))

    if (faces === 6 && count <= 3) {
      try {
        const face = await diceFace(rolls[0])
        const sticker = await createSticker(face, { emojis: ['🎲'] })
        await conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
        return
      } catch {
        /* si el sticker falla y no hay texto, se manda el texto */
      }
    }

    if (simple) await m.reply(render(rolls, faces, total))
  }
}
