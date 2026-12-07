import config from '../../config.js'
import { stickerToImage } from '../../lib/sticker.js'

export default {
  name: 'toimg',
  alias: ['toimage', 'imagen'],
  category: 'stickers',
  desc: 'Convierte un sticker en imagen PNG',
  usage: 'toimg (responde a un sticker)',
  cooldown: 5,
  async run(m, { conn }) {
    if (!m.quoted || m.quoted.mtype !== 'stickerMessage') {
      return m.reply(`🖼️ Responde a un sticker con *#toimg*.\n\n— ${config.botName}`)
    }
    const webp = await m.quoted.download()
    const png = await stickerToImage(webp)
    await conn.sendMessage(
      m.chat,
      { image: png, caption: `🖼️ *${config.botName}* — sticker convertido` },
      { quoted: m.raw }
    )
  }
}
