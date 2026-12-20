import config from '../../config.js'
import { cleanBrandName, resetBrand, saveBrand } from '../../lib/brand.js'

const OFF = ['reset', 'default', 'del', 'restablecer', 'original']

export default {
  name: 'setspamname',
  alias: ['spamname', 'setnombrespam', 'nombrespam'],
  category: 'owner',
  desc: 'Cambia el nombre que muestra el spam de Fondo de Bikini (PLANKTON SPAM)',
  usage: 'setspamname <nombre> | setspamname reset',
  owner: true,
  cooldown: 3,
  async run(m, { text }) {
    const value = String(text || '').trim()
    if (!value) {
      return m.reply(
        [
          `${config.botEmoji} *Nombre del spam 🍍 Fondo de Bikini*`,
          '',
          `▸ Actual: *${config.spamName}*`,
          `▸ Cambiar: *${config.prefix[0]}setspamname SPAM PRO*`,
          `▸ Restablecer: *${config.prefix[0]}setspamname reset*`
        ].join('\n')
      )
    }
    try {
      if (OFF.includes(value.toLowerCase())) {
        const brand = await resetBrand('spamName')
        return m.reply(`✅ Nombre de spam restablecido a *${brand.spamName}*.`)
      }
      const name = cleanBrandName(value, { label: 'nombre de spam' })
      const brand = await saveBrand({ spamName: name })
      return m.reply(
        [
          '✅ *Nombre de spam actualizado*',
          '',
          `${brand.botEmoji} *${brand.spamName}*`,
          '',
          `▸ Prueba: *${config.prefix[0]}spam*`
        ].join('\n')
      )
    } catch (error) {
      return m.reply(`❌ ${error.message}`)
    }
  }
}
