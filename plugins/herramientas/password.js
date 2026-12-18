import crypto from 'node:crypto'
import config from '../../config.js'
import { sendButtons } from '../../lib/buttons.js'

const CHARSETS = {
  basic: 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  strong: 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?-_',
  numeric: '0123456789'
}

export default {
  name: 'password',
  alias: ['passgen'],
  category: 'herramientas',
  desc: 'Genera contraseñas seguras',
  usage: 'password [longitud] [basic|strong|numeric]',
  cooldown: 2,
  async run(m, { args, conn }) {
    const length = Math.min(Math.max(Number(args[0]) || 16, 6), 64)
    const type = CHARSETS[args[1]] ? args[1] : 'strong'
    const charset = CHARSETS[type]
    let password = ''
    for (let index = 0; index < length; index += 1) {
      password += charset[crypto.randomInt(0, charset.length)]
    }
    const text = `🔐 *${config.botName}* — Contraseña generada\n\n\`${password}\`\n\n📏 Longitud: *${length}*\n🎛️ Tipo: *${type}*`
    if (!conn) return m.reply(text)
    return sendButtons(conn, m.chat, {
      text,
      buttons: [
        { text: '📋 Copiar contraseña', copy: password },
        { text: '🔁 Otra contraseña', id: `password ${length} ${type}` }
      ],
      quoted: m.raw
    })
  }
}
