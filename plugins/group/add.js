import config from '../../config.js'
import { cleanPhoneNumber, participantMatches } from '../../lib/functions.js'

export default {
  name: 'add',
  alias: ['agregar'],
  category: 'group',
  desc: 'Agrega un número al grupo',
  usage: 'add 50375638328',
  admin: true,
  botAdmin: true,
  group: true,
  cooldown: 5,
  async run(m, { text, conn, metadata }) {
    const number = cleanPhoneNumber(text)
    if (!number || number.length < 8) {
      return m.reply('✏️ Escribe el número con código de país.\nEjemplo: *#add 50375638328*')
    }
    const target = `${number}@s.whatsapp.net`
    if (metadata?.participants?.some((participant) => participantMatches(participant, target))) {
      return m.reply('⚠️ Ese número ya está en el grupo.')
    }
    const result = await conn.groupParticipantsUpdate(m.chat, [target], 'add')
    const status = result?.[0]?.status
    if (status === '403') {
      return m.reply(
        '⚠️ No se pudo agregar: el usuario tiene la privacidad activada.\n\nEnvíale este enlace de invitación.'
      )
    }
    if (status === '409') return m.reply('⚠️ El usuario ya está en el grupo.')
    return m.reply(`✅ *${config.botName}* agregó a +${number} al grupo.`)
  }
}
