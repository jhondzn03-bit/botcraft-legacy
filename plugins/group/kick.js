import config from '../../config.js'
import { isGroupAdmin, isOwner, mentionText, resolveTargetJid } from '../../lib/functions.js'

export default {
  name: 'kick',
  alias: ['expulsar', 'banear'],
  category: 'group',
  desc: 'Expulsa a un miembro del grupo',
  usage: 'kick @usuario | responde a un mensaje',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 3,
  async run(m, { text, conn, metadata }) {
    const target = resolveTargetJid(m, text)
    if (!target) return m.reply('✏️ Menciona o responde al mensaje del usuario a expulsar.')
    if (target === conn.user.id) return m.reply('🚫 No puedo expulsarme a mí mismo.')
    if (isOwner(target)) return m.reply('🚫 No puedo expulsar a un propietario del bot.')
    if (isGroupAdmin(metadata, target)) return m.reply('🚫 No puedo expulsar a un administrador del grupo.')

    await conn.groupParticipantsUpdate(m.chat, [target], 'remove')
    await m.reply(`✅ *${config.botName}* expulsó a ${mentionText(target, metadata)}.`, { mentions: [target] })
  }
}
