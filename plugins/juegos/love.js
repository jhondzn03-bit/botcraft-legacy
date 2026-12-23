import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'love',
  alias: [],
  category: 'juegos',
  desc: 'Comando love',
  usage: 'love',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('love', m, ctx)
  }
}
