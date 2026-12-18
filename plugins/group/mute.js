import config from '../../config.js'
import { saveActionSticker } from '../../lib/group-stickers.js'

export default {
  name: 'mute',
  alias: ['unmute', 'cerrar', 'abrir'],
  category: 'group',
  desc: 'Cierra o abre el grupo (solo administradores pueden escribir) o guarda el sticker de abrir/cerrar',
  usage: 'mute | unmute | abrir | cerrar | (responde a un sticker con .abrir o .cerrar)',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { command, conn, chat }) {
    const isSticker = m.quoted?.mtype === 'stickerMessage'
    const isAbrir = command === 'abrir'
    const isCerrar = command === 'cerrar'

    // Responde a un sticker con .abrir o .cerrar para guardarlo como atajo del grupo.
    if ((isAbrir || isCerrar) && isSticker) {
      if (!chat) return m.reply('⚠️ No pude leer la configuración de este grupo.')
      const buffer = await m.quoted.download()
      const action = isAbrir ? 'abrir' : 'cerrar'
      await saveActionSticker(chat, action, buffer)
      return m.reply(
        action === 'abrir'
          ? '✅ Sticker para *abrir* guardado en este grupo.\nCuando un admin lo mande, el grupo se abrirá 🔓.'
          : '✅ Sticker para *cerrar* guardado en este grupo.\nCuando un admin lo mande, el grupo se cerrará 🔒.'
      )
    }

    const close = command === 'mute' || isCerrar
    await conn.groupSettingUpdate(m.chat, close ? 'announcement' : 'not_announcement')
    return m.reply(
      close
        ? `🔒 *Grupo cerrado*\n\nSolo los administradores pueden enviar mensajes.\n\n— ${config.botName}`
        : `🔓 *Grupo abierto*\n\nTodos los miembros pueden enviar mensajes.\n\n— ${config.botName}`
    )
  }
}
