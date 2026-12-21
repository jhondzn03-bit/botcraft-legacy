import { hiddenMentions } from './n.js'

export default {
  name: 'n2',
  alias: ['notify2'],
  category: 'group',
  desc: 'Envía un mensaje con mención oculta a todos (doble aviso fantasma)',
  usage: 'n2 <texto>',
  group: true,
  cooldown: 8,
  async run(m, { text, conn, metadata }) {
    const participants = metadata?.participants || []
    if (!participants.length) return m.reply('⚠️ No pude leer los miembros del grupo.')
    const mentions = hiddenMentions(participants, conn.user?.id)
    const body = String(text || '').trim() || String(m.quoted?.text || '').trim()
    if (!body) return m.reply('✏️ Escribe el texto. Ejemplo: *.n2 reunión hoy*')
    await conn.sendMessage(m.chat, { text: body, mentions })
    return conn.sendMessage(m.chat, { text: 'ㅤ', mentions })
  }
}
