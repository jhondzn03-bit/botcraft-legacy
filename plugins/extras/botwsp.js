import config from '../../config.js'
import { listSubs } from '../../lib/subbots.js'

export default {
  name: 'botwsp',
  alias: ['infobot', 'datosbot'],
  category: 'extras',
  desc: 'Muestra los datos del bot y su enlace de WhatsApp',
  usage: 'botwsp',
  cooldown: 3,
  async run(m, ctx = {}) {
    const raw = String(ctx.conn?.user?.id || config.pairing?.number || '').split(':')[0].split('@')[0]
    const number = raw.replace(/\D/g, '')
    const subs = listSubs()
    const online = subs.filter((sub) => sub.connected).length
    const lines = [
      '╭─ ୨୧ 𝐄𝐱𝐭𝐫𝐚𝐬 ‹𝟹  ─ ─ ╮',
      `│˚.🧽 Nombre: ${config.botName}`,
      `│˚.📦 Versión: ${config.version}`,
      `│˚.👑 Owner: ${config.owners[0]?.name || 'Owner'} (${config.owners[0]?.number || '-'})`,
      `│˚.🤖 Subbots: ${subs.length} (${online} en línea)`,
      `│˚.🔗 Enlace: ${number ? `https://wa.me/${number}` : 'no disponible'}`,
      '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯'
    ]
    if (number) {
      return m.reply(lines.join('\n'))
    }
    return m.reply(`${lines.join('\n')}\n\nEscribe *.code número* para vincular un subbot.`)
  }
}
