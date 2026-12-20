import config from '../../config.js'

export default {
  name: 'redes',
  alias: ['contacto', 'links'],
  category: 'extras',
  desc: 'Muestra los enlaces y contactos oficiales del bot',
  usage: 'redes',
  cooldown: 3,
  async run(m, ctx = {}) {
    const raw = String(ctx.conn?.user?.id || config.pairing?.number || '').split(':')[0].split('@')[0]
    const bot = raw.replace(/\D/g, '')
    const owner = String(config.owners[0]?.number || '').replace(/\D/g, '')
    const lines = [
      '╭─ ୨୧ 𝐄𝐱𝐭𝐫𝐚𝐬 ‹𝟹  ─ ─ ╮',
      bot ? `│˚.🤖 Bot: https://wa.me/${bot}` : null,
      owner ? `│˚.👑 Owner: https://wa.me/${owner}` : null,
      config.menu?.groupUrl ? `│˚.👥 Grupo: ${config.menu.groupUrl}` : null,
      '╰─ ─ ─ ─ ─ ─ ─ ─ ୨୧ ─ ─ ╯'
    ].filter(Boolean)
    return m.reply(lines.join('\n'))
  }
}
