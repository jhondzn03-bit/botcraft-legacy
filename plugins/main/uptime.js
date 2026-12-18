import config from '../../config.js'
import { getUptime } from '../../lib/functions.js'

export default {
  name: 'uptime',
  alias: ['encendido', 'activo', 'botuptime'],
  category: 'main',
  desc: 'Muestra cuánto tiempo lleva encendido el bot',
  usage: 'uptime',
  cooldown: 2,
  async run(m) {
    await m.reply(
      [
        '╭········「 ⏱️ UPTIME 」········',
        `┃ ${config.botEmoji} *${config.botName}*`,
        `┃ 🟢 En línea desde hace *${getUptime()}*`,
        `┃ ⚡ Versión: *v${config.version}*`,
        '╰········⬣'
      ].join('\n')
    )
  }
}
