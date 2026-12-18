import config from '../../config.js'
import { brandInfo, cleanBrandName, resetBrand, saveBrand } from '../../lib/brand.js'

const OFF = ['reset', 'default', 'del', 'restablecer', 'original']

export default {
  name: 'setnamebot',
  alias: ['botname', 'setbotname', 'nombrebot'],
  category: 'owner',
  desc: 'Cambia el nombre del bot en todos los mensajes y menús',
  usage: 'setnamebot <nombre> | setnamebot reset',
  owner: true,
  cooldown: 3,
  async run(m, { text }) {
    const value = String(text || '').trim()
    if (!value) {
      return m.reply(
        [
          `${config.botEmoji} *Nombre del bot*`,
          '',
          `▸ Actual: *${config.botName}*`,
          `▸ Cambiar: *${config.prefix[0]}setnamebot MI BOT*`,
          `▸ Restablecer: *${config.prefix[0]}setnamebot reset*`
        ].join('\n')
      )
    }
    try {
      if (OFF.includes(value.toLowerCase())) {
        const brand = await resetBrand('botName')
        return m.reply(`✅ Nombre restablecido a *${brand.botName}*.`)
      }
      const name = cleanBrandName(value, { label: 'nombre del bot' })
      const brand = await saveBrand({ botName: name })
      return m.reply(
        [
          '✅ *Nombre del bot actualizado*',
          '',
          `${brand.botEmoji} *${brand.botName}*`,
          '',
          'Se aplicó en menús, comandos y mensajes.',
          `_Para el módulo de spam usa: ${config.prefix[0]}setspamname_`
        ].join('\n')
      )
    } catch (error) {
      return m.reply(`❌ ${error.message}`)
    }
  }
}
