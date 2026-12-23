import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'slot',
  alias: [],
  category: 'juegos',
  desc: 'Comando slot',
  usage: 'slot',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('slot', m, ctx)
  }
}
