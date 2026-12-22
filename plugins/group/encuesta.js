import config from '../../config.js'

export default {
  name: 'encuesta',
  alias: ['poll', 'votacion'],
  category: 'group',
  desc: 'Crea una encuesta en el grupo',
  usage: 'encuesta pregunta | opcion1 | opcion2',
  admin: true,
  group: true,
  cooldown: 5,
  async run(m, { conn, text }) {
    const parts = String(text || '').split('|').map((item) => item.trim()).filter(Boolean)
    if (parts.length < 3) {
      return m.reply('Uso: *.encuesta pregunta | opcion1 | opcion2* (mínimo 2 opciones)')
    }
    const name = parts[0]
    const values = parts.slice(1)
    try {
      await conn.sendMessage(m.chat, {
        poll: { name, values, selectableCount: 1 }
      })
      return m.reply(`📊 Encuesta creada por *${config.botName}*.`)
    } catch (error) {
      return m.reply(`⚠️ No pude crear la encuesta: ${String(error.message || error).slice(0, 120)}`)
    }
  }
}
