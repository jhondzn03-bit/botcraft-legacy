import fs from 'fs-extra'
import config from '../../config.js'
import { defaultPfpFile, PFP_VERSION } from '../../lib/banner.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export default {
  name: 'setpfp',
  alias: ['setfoto', 'fotobot', 'setprofilepic'],
  category: 'owner',
  owner: true,
  desc: 'Cambia la foto de perfil del bot (por defecto: imagen de Cuervo Géminis ♊)',
  usage: 'setpfp | setpfp (responde a una imagen) | setpfp <enlace>',
  cooldown: 8,
  async run(m, { conn, text, db }) {
    const option = String(text || '').trim().toLowerCase()

    const quoted = m.quoted?.isMedia ? m.quoted : null
    const source = quoted || (m.isMedia ? m : null)
    const url = firstUrl(text)

    let buffer = null
    if (option === 'default' || option === 'reset' || option === 'bob' || option === 'defecto') {
      if (!(await fs.pathExists(defaultPfpFile))) {
        return m.reply('❌ No encontré la imagen de Cuervo Géminis incluida en el bot.')
      }
      buffer = await fs.readFile(defaultPfpFile)
    } else if (source && String(source.mtype || '').includes('image')) {
      buffer = await source.download()
    } else if (url) {
      buffer = await getBuffer(url)
    } else {
      return m.reply(
        [
          `${config.botEmoji} *Foto de perfil de ${config.botName}*`,
          '',
          '▸ Usa la de Cuervo Géminis: *#setpfp*',
          '▸ Responde a una imagen con *#setpfp*',
          '▸ O usa *#setpfp https://enlace/de/imagen.jpg*'
        ].join('\n')
      )
    }

    await m.reply('⏳ Cambiando la foto de perfil...')
    try {
      if (!conn?.user?.id) return m.reply('❌ El bot no está conectado a WhatsApp.')
      await conn.updateProfilePicture(conn.user.id, buffer)
      if (db?.data?.settings) {
        db.data.settings.pfpApplied = true
        db.data.settings.pfpVersion = PFP_VERSION
        db.scheduleSave?.()
      }
      return m.reply(`✅ Foto de perfil actualizada con la temática de Cuervo Géminis ♊`)
    } catch (error) {
      return m.reply(`❌ No pude cambiar la foto de perfil.\nMotivo: ${error?.message || 'sin respuesta'}`)
    }
  }
}
