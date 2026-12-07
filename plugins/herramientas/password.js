import crypto from 'node:crypto'
import config from '../../config.js'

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
  async run(m, { args }) {
    const length = Math.min(Math.max(Number(args[0]) || 16, 6), 64)
    const type = CHARSETS[args[1]] ? args[1] : 'strong'
    const charset = CHARSETS[type]
    let password = ''
    for (let index = 0; index < length; index += 1) {
      password += charset[crypto.randomInt(0, charset.length)]
    }
    return m.reply(
      `🔐 *${config.botName}* — Contraseña generada\n\n\`${password}\`\n\n📏 Longitud: *${length}*\n🎛️ Tipo: *${type}*`
    )
  }
}
