import config from '../../config.js'
import { sleep } from '../../lib/functions.js'

export default {
  name: 'broadcast',
  alias: ['bc', 'difundir'],
  category: 'owner',
  desc: 'Envía un mensaje a todos los chats conocidos por el bot',
  usage: 'broadcast <mensaje>',
  owner: true,
  cooldown: 30,
  async run(m, { text, conn, db }) {
    if (!text) return m.reply('✏️ Escribe el mensaje a difundir.')
    const chats = Object.keys(db.data.chats || {})
    const targets = [...new Set([...chats, ...Object.keys(conn.chats || {})])].filter(
      (jid) => jid.endsWith('@g.us') || jid.endsWith('@s.whatsapp.net')
    )
    if (!targets.length) return m.reply('⚠️ No hay chats registrados todavía.')

    await m.reply(`📣 Enviando difusión a *${targets.length}* chats...`)
    let sent = 0
    let failed = 0
    for (const jid of targets) {
      try {
        await conn.sendMessage(jid, { text: `📢 *${config.botName}*\n\n${text}` })
        sent += 1
      } catch {
        failed += 1
      }
      await sleep(800)
    }
    return m.reply(`✅ Difusión terminada.\n\nEnviados: *${sent}*\nFallidos: *${failed}*`)
  }
}
