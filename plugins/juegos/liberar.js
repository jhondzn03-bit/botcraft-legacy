import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'liberar',
  alias: [],
  category: 'juegos',
  desc: 'Comando liberar',
  usage: 'liberar',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('liberar', m, ctx)
  }
}
