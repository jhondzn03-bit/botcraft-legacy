import config from '../../config.js'

export default {
  name: 'setkick',
  alias: ['setkickmsg', 'kickmsg'],
  category: 'group',
  desc: 'Configura el mensaje de expulsión',
  usage: 'setkick [mensaje]',
  admin: true,
  group: true,
  cooldown: 4,
  async run(m, { text, db }) {
    const msg = String(text || '').trim()
    if (!msg) return m.reply('Uso: *.setkick [mensaje]*')
    db.settings = db.settings || {}
    db.settings.kickMessage = msg
    db.scheduleSave?.()
    return m.reply(`✅ Mensaje de expulsión guardado:\n${msg}`)
  }
}
