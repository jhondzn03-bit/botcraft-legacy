import fs from 'fs-extra'
import { removeBanner, saveBanner, getBannerBuffer } from '../../lib/banner.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export default {
  name: 'setbanner',
  alias: ['banner', 'setmenu'],
  category: 'owner',
  owner: true,
  desc: 'Cambia la imagen que aparece junto al menú',
  usage: 'setbanner (responde a una imagen) | setbanner <enlace> | setbanner del',
  cooldown: 4,
  async run(m, { text }) {
    const option = String(text || '').trim().toLowerCase()

    if (option === 'del' || option === 'delete' || option === 'remove' || option === 'borrar') {
      await removeBanner()
      return m.reply('🗑️ Banner eliminado. El menú usará el banner de Cuervo Géminis 🌑.')
    }

    if (option === 'default' || option === 'reset' || option === 'defecto' || option === 'bob') {
      await removeBanner()
      return m.reply('✅ Banner restablecido al de Cuervo Géminis 🌑. Pruébalo con *#menu*.')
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
      const current = await getBannerBuffer()
      return m.reply(
        [
          '🖼️ *Banner del menú*',
          '',
          current ? '✅ Hay un banner configurado.' : '⚠️ No hay banner configurado.',
          '',
          '▸ Responde a una *imagen* con *#setbanner*',
          '▸ O usa *#setbanner https://enlace/de/imagen.jpg*',
          '▸ Para quitarlo: *#setbanner del*',
          '▸ Banner de Cuervo Géminis: *#setbanner default*'
        ].join('\n')
      )
    }

    await m.reply('⏳ Guardando banner...')
    await saveBanner(buffer)
    await m.reply(
      [
        '✅ *Banner actualizado*',
        '',
        'A partir de ahora el menú se envía con la imagen pegada al mensaje,',
        'sin mandar dos mensajes separados.',
        '',
        'Pruébalo con *#menu*.'
      ].join('\n')
    )
  }
}
