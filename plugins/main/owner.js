import config from '../../config.js'
import { digitsOf } from '../../lib/functions.js'

const prettyNumber = (number) => {
  const digits = digitsOf(number)
  if (digits.startsWith('503') && digits.length === 11) {
    return `+503 ${digits.slice(3, 7)}-${digits.slice(7)}`
  }
  return `+${digits}`
}

export default {
  name: 'owner',
  alias: ['propietario', 'dueño', 'dueno', 'creador'],
  category: 'main',
  desc: 'Envía la tarjeta de contacto del propietario del bot',
  usage: 'owner',
  cooldown: 5,
  async run(m, { conn }) {
    const owner = config.owners[0]
    if (!owner) return m.reply('⚠️ El propietario no está configurado.')

    const number = digitsOf(owner.number)
    const name = owner.name || 'Propietario'

    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${name}`,
      `ORG:${config.botName}`,
      `TITLE:Propietario de ${config.botName}`,
      `TEL;type=CELL;type=VOICE;waid=${number}:${prettyNumber(number)}`,
      'END:VCARD'
    ].join('\n')

    await conn.sendMessage(
      m.chat,
      { contacts: { displayName: `${name} • ${config.botName}`, contacts: [{ vcard }] } },
      { quoted: m.raw }
    )
  }
}
