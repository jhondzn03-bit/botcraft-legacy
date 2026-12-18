import { renameSub } from '../../lib/subbots.js'

export default {
  name: 'subname',
  alias: ['subrename'],
  category: 'subbots',
  owner: true,
  desc: 'Ponle nombre a un subbot: .subname número Nombre',
  usage: 'subname 50312345678 MiBot',
  cooldown: 3,
  async run(m, { text }) {
    const [num, ...rest] = String(text || '').trim().split(/\s+/)
    if (!num || !rest.length) return m.reply('Uso: *.subname 50312345678 MiBot*')
    try {
      const res = await renameSub(num, rest.join(' '))
      return m.reply(`🏷️ Subbot *+${res.number}* ahora se llama *${res.name}*.`)
    } catch (error) {
      return m.reply(`⚠️ ${String(error.message || error).slice(0, 150)}`)
    }
  }
}
