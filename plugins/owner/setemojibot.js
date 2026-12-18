import config from '../../config.js'
import { cleanBrandEmoji, resetBrand, saveBrand } from '../../lib/brand.js'

const OFF = ['reset', 'default', 'del', 'restablecer', 'original']

export default {
  name: 'setemojibot',
  alias: ['emojibot', 'setbotemoji', 'setemoji'],
  category: 'owner',
  desc: 'Cambia el emoji del bot en menús y mensajes',
  usage: 'setemojibot <emoji> | setemojibot reset',
  owner: true,
  cooldown: 3,
  async run(m, { text }) {
    const value = String(text || '').trim()
    if (!value) {
      return m.reply(
        [
          `${config.botEmoji} *Emoji del bot*`,
          '',
          `▸ Actual: *${config.botEmoji}*`,
          `▸ Cambiar: *${config.prefix[0]}setemojibot 🤖*`,
          `▸ Restablecer: *${config.prefix[0]}setemojibot reset*`
        ].join('\n')
      )
    }
    try {
      if (OFF.includes(value.toLowerCase())) {
        const brand = await resetBrand('botEmoji')
        return m.reply(`✅ Emoji restablecido a ${brand.botEmoji}`)
      }
      const emoji = cleanBrandEmoji(value)
      const brand = await saveBrand({ botEmoji: emoji })
      return m.reply(`${brand.botEmoji} *Emoji del bot actualizado*\n\nAhora se usa *${brand.botEmoji}* en menús y mensajes.`)
    } catch (error) {
      return m.reply(`❌ ${error.message}`)
    }
  }
}
