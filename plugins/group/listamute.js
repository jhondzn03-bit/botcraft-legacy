import { mutedList } from '../../lib/mute-store.js'

export default {
  name: 'listamute',
  alias: ['mutedlist', 'silenciados'],
  category: 'group',
  desc: 'Muestra la lista de usuarios silenciados en este grupo',
  usage: 'listamute',
  group: true,
  cooldown: 3,
  async run(m) {
    const list = mutedList(m.chat)
    if (!list.length) return m.reply('🔊 No hay usuarios silenciados en este grupo.')
    return m.reply(
      [
        '🔇 *USUARIOS SILENCIADOS*',
        '',
        ...list.map((id, index) => `${index + 1}. +${String(id).split('@')[0]}`),
        '',
        `Total: *${list.length}*`
      ].join('\n')
    )
  }
}
