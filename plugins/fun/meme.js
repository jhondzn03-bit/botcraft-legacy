import config from '../../config.js'
import { memeImage } from '../../lib/image.js'
import { getImageSource } from '../herramientas/hd.js'

export default {
  name: 'meme',
  alias: ['memear', 'texto'],
  category: 'fun',
  desc: 'Pone texto arriba y abajo a una imagen',
  usage: 'meme texto de arriba | texto de abajo',
  cooldown: 10,
  async run(m, { text, conn }) {
    const buffer = await getImageSource(m, '')
    if (!buffer) {
      return m.reply(
        [
          `😂 *${config.botName}* — Meme`,
          '',
          'Responde a una *imagen* y escribe:',
          '',
          '▸ *#meme texto de arriba*',
          '▸ *#meme arriba | abajo*',
          '',
          '_Si no pones "|" todo el texto va arriba._'
        ].join('\n')
      )
    }

    const [top, bottom] = String(text || '').split('|').map((part) => part.trim())
    if (!top && !bottom) {
      return m.reply('✍️ Escribe el texto del meme. Ejemplo: *#meme cuando el bot responde | por fin*')
    }

    await m.reply(config.messages.wait)
    const meme = await memeImage(buffer, { top, bottom })

    await conn.sendMessage(
      m.chat,
      { image: meme, mimetype: 'image/png', caption: `😂 *Meme* · ${config.botName}` },
      { quoted: m.raw }
    )
  }
}
