import config from '../../config.js'
import { minJoinMembers, tooSmallToJoin } from '../../lib/group-join.js'

const inviteCode = (input = '') => {
  const match = String(input).match(/(?:chat\.whatsapp\.com\/|invite=)([a-zA-Z0-9_-]+)/)
  if (match) return match[1]
  const trimmed = String(input).trim()
  return /^[a-zA-Z0-9_-]{10,}$/.test(trimmed) ? trimmed : null
}

export default {
  name: 'join',
  alias: ['unir', 'entrar'],
  category: 'group',
  desc: 'Une al bot a un grupo con enlace o código de invitación',
  usage: 'join <enlace|código>',
  owner: true,
  cooldown: 5,
  async run(m, { text, conn }) {
    const code = inviteCode(text)
    if (!code) {
      return m.reply(
        '✏️ Envía un enlace o código de invitación.\nEjemplo: *.join https://chat.whatsapp.com/XXXX*'
      )
    }
    await m.react('⏳').catch(() => {})
    try {
      const info = await conn.groupGetInviteInfo(code).catch(() => null)
      if (tooSmallToJoin(info, code)) {
        await m.react('❌').catch(() => {})
        const size = Number(info?.size || 0)
        return m.reply(
          `⚠️ No me uno a grupos pequeños.\n\n` +
            `👥 Miembros: *${size || 'desconocidos'}* (mínimo ${minJoinMembers()}).\n` +
            `💡 Si es un grupo propio, agrega su código en OWN_GROUP_CODES.`
        )
      }
      const result = await conn.groupAcceptInvite(code)
      const jid = typeof result === 'string' ? result : info?.id || ''
      await m.react('✅').catch(() => {})
      return m.reply(
        `✅ *${config.botName}* se unió al grupo.` +
          (info?.subject ? `\n\n📛 ${info.subject}` : '') +
          (jid ? `\n🆔 ${jid}` : '')
      )
    } catch (error) {
      await m.react('❌').catch(() => {})
      return m.reply(`❌ No se pudo unir: ${error.message || 'enlace inválido o expirado'}`)
    }
  }
}
