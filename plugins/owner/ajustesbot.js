import config from '../../config.js'
import { brandInfo } from '../../lib/brand.js'

export default {
  name: 'ajustesbot',
  alias: ['botconfig', 'personalizar', 'branding'],
  category: 'owner',
  desc: 'Panel rápido de personalización del bot',
  usage: 'ajustesbot',
  owner: true,
  cooldown: 3,
  async run(m, { prefix }) {
    const brand = brandInfo()
    const p = prefix || config.prefix[0] || '.'
    await m.reply(
      [
        '╭········「 ⚙️ PERSONALIZACIÓN 」········',
        `┃ ${brand.botEmoji} Nombre: *${brand.botName}*`,
        `┃ ${brand.botEmoji} Emoji: *${brand.botEmoji}*`,
        `┃ 🧰 Spam: *${brand.spamName}*`,
        `┃ 🔑 Prefijos: ${config.prefix.map((item) => `\`${item}\``).join(' ')}`,
        '╰········⬣',
        '',
        '*Cambios rápidos (solo dueño):*',
        `▸ *${p}setnamebot <nombre>* — nombre del bot`,
        `▸ *${p}setemojibot <emoji>* — emoji del bot`,
        `▸ *${p}setspamname <nombre>* — nombre de SPAM`,
        `▸ *${p}setprefix <símbolos>* — prefijos`,
        '',
        '_Usa "reset" en cualquiera para volver al valor original._'
      ].join('\n')
    )
  }
}
