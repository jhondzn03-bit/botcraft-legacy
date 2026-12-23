import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'infinito',
  alias: [],
  category: 'juegos',
  desc: 'Comando infinito',
  usage: 'infinito',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('infinito', m, ctx)
  }
}
