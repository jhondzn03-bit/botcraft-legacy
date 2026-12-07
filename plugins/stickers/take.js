import config from '../../config.js'
import { addExif } from '../../lib/sticker.js'

export default {
  name: 'take',
  alias: ['wm', 'marca'],
  category: 'stickers',
  desc: 'Cambia el nombre y autor de un sticker respondido',
  usage: 'take <paquete> | <autor>',
  cooldown: 5,
  async run(m, { text, conn }) {
    const quoted = m.quoted
    if (!quoted || quoted.mtype !== 'stickerMessage') {
      return m.reply(`🩹 Responde a un sticker con *#take Nombre | Autor*.\n\n— ${config.botName}`)
    }
    const [packname, author] = text
      ? text.split('|').map((part) => part.trim())
      : [config.sticker.packname, config.sticker.author]

    const buffer = await quoted.download()
    const sticker = await addExif(buffer, packname || config.sticker.packname, author || config.sticker.author)
    await conn.sendMessage(m.chat, { sticker }, { quoted: m.raw })
  }
}
