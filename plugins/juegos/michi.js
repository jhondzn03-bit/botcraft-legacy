import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'michi',
  alias: [],
  category: 'juegos',
  desc: 'Comando michi',
  usage: 'michi',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('michi', m, ctx)
  }
}
