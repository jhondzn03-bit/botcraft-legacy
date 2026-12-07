import QRCode from 'qrcode'
import config from '../../config.js'

export default {
  name: 'qr',
  alias: ['qrcode'],
  category: 'herramientas',
  desc: 'Genera un código QR a partir de un texto o enlace',
  usage: 'qr <texto o enlace>',
  cooldown: 5,
  async run(m, { text, conn }) {
    if (!text) return m.reply('🔳 Escribe el texto o enlace.\nEjemplo: *#qr https://github.com*')
    const buffer = await QRCode.toBuffer(text.slice(0, 1200), {
      width: 640,
      margin: 2,
      color: { dark: '#101820', light: '#ffffff' }
    })
    await conn.sendMessage(
      m.chat,
      { image: buffer, caption: `🔳 *${config.botName}* — Código QR\n\n${text.slice(0, 200)}` },
      { quoted: m.raw }
    )
  }
}
