import config from '../../config.js'
import { sleep } from '../../lib/functions.js'

export default {
  name: 'restart',
  alias: ['reiniciar'],
  category: 'owner',
  desc: 'Reinicia el proceso del bot (requiere que el hosting lo reinicie)',
  usage: 'restart',
  owner: true,
  cooldown: 5,
  async run(m, { db }) {
    await m.reply(`♻️ Reiniciando *${config.botName}*...\n\nSi el hosting no reinicia el proceso automáticamente, inícialo de nuevo desde el panel.`)
    await db.flush()
    await sleep(1500)
    process.exit(0)
  }
}
