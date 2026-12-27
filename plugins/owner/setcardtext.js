import config from '../../config.js'
import db from '../../lib/database.js'
import { resetCardCache } from '../../lib/buttons.js'

const OFF = ['reset', 'default', 'del', 'borrar', 'restablecer', 'original']

export default {
  name: 'setcardtext',
  alias: ['settextotarjeta', 'setcard', 'setestadotexto', 'tarjetatexto'],
  category: 'owner',
  owner: true,
  desc: 'Cambia el texto fijo de la tarjeta de estado que sale en cada mensaje',
  usage: 'setcardtext <texto> | setcardtext reset',
  cooldown: 3,
  async run(m, { text, prefix }) {
    const p = prefix || config.prefix[0] || '.'
    const value = String(text || '').replace(/\s+/g, ' ').trim()

    if (!value) {
      const current = String(db.data?.settings?.cardText || '').trim()
      return m.reply(
        [
          '🏷️ *Texto de la tarjeta de estado*',
          '',
          current ? `▸ Actual: *${current}*` : '⚙️ Sin texto fijo: se usa el nombre del spam.',
          '',
          `▸ Cambiar: *${p}setcardtext CUERVO STORE*`,
          `▸ Restablecer: *${p}setcardtext reset*`,
          `▸ Miniatura: *${p}setmini*`
        ].join('\n')
      )
    }

    if (db.data) {
      db.data.settings = db.data.settings || {}
      if (OFF.includes(value.toLowerCase())) {
        db.data.settings.cardText = null
        await db.write()
        resetCardCache()
        return m.reply('✅ Texto fijo quitado. La tarjeta vuelve a usar el texto de cada mensaje.')
      }
      const newText = value.slice(0, 180)
      db.data.settings.cardText = newText
      await db.write()
      resetCardCache()
      return m.reply(
        [
          '✅ *Texto de la tarjeta actualizado*',
          '',
          `▸ Ahora: *${newText}*`,
          '',
          'Se usará fijo en todos los mensajes.',
          `▸ Prueba: *${p}testcard*`
        ].join('\n')
      )
    }
    return m.reply('❌ No se pudo guardar el texto.')
  }
}
