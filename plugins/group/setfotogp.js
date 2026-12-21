import config from '../../config.js'
import { firstUrl, getBuffer } from '../../lib/functions.js'

export default {
  name: 'setfotogp',
  alias: ['fotogrupo', 'setgroupicon'],
  category: 'group',
  desc: 'Cambia la foto del grupo (responde a una imagen o envía un enlace)',
  usage: 'setfotogp (responde a una imagen) | setfotogp <enlace>',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 8,
  async run(m, { conn, text }) {
    const quoted = m.quoted?.isMedia ? m.quoted : null
    const source = quoted || (m.isMedia ? m : null)
    const url = firstUrl(text)
    let buffer = null
    if (source && String(source.mtype || '').includes('image')) buffer = await source.download()
    else if (url) buffer = await getBuffer(url)
    if (!buffer) {
      return m.reply(
        `🖼️ Responde a una imagen con *${config.prefix[0]}setfotogp* o envía un enlace.`
      )
    }
    await conn.updateProfilePicture(m.chat, buffer)
    return m.reply(`✅ Foto del grupo actualizada.\n\n— ${config.botName}`)
  }
}
