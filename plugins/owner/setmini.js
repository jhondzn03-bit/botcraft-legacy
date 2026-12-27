import fs from 'fs-extra'
import config from '../../config.js'
import { cardThumbFile, removeCardThumb, saveCardThumb } from '../../lib/buttons.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export default {
  name: 'setmini',
  alias: ['setminiatura', 'setcardimg', 'setfototarjeta', 'mini'],
  category: 'owner',
  owner: true,
  desc: 'Cambia la miniatura de la tarjeta de estado que sale en cada mensaje',
  usage: 'setmini (responde a una imagen) | setmini <enlace> | setmini reset',
  cooldown: 4,
  async run(m, { text, prefix }) {
    const p = prefix || config.prefix[0] || '.'
    const option = String(text || '').trim().toLowerCase()

    if (['reset', 'default', 'del', 'borrar', 'remove'].includes(option)) {
      await removeCardThumb()
      return m.reply('✅ Miniatura restablecida a la de Cuervo Géminis ♊.')
    }

    const quoted = m.quoted?.isMedia ? m.quoted : null
    const source = quoted || (m.isMedia ? m : null)
    const url = firstUrl(text)

    let buffer
    if (source && String(source.mtype || '').includes('image')) {
      buffer = await source.download()
    } else if (url) {
      buffer = await getBuffer(url)
    } else {
      const custom = await fs.pathExists(cardThumbFile())
      return m.reply(
        [
          '🖼️ *Miniatura de la tarjeta de estado*',
          '',
          custom ? '✅ Hay una miniatura propia puesta.' : '⚙️ Se usa la miniatura de Cuervo Géminis.',
          '',
          `▸ Responde a una *imagen* con *${p}setmini*`,
          `▸ O usa *${p}setmini https://enlace/de/imagen.jpg*`,
          `▸ Para volver a la original: *${p}setmini reset*`,
          `▸ Para cambiar el texto: *${p}setcardtext <texto>*`
        ].join('\n')
      )
    }

    try {
      await m.reply('⏳ Guardando miniatura...')
      await saveCardThumb(buffer)
      return m.reply(
        [
          '✅ *Miniatura actualizada*',
          '',
          'Se usará como miniatura de la tarjeta en todos los mensajes.',
          '',
          `▸ Prueba: *${p}testcard*`
        ].join('\n')
      )
    } catch (error) {
      return m.reply(`❌ No se pudo guardar la miniatura: ${error.message}`)
    }
  }
}
