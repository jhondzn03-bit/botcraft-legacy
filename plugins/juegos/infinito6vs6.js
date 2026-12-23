import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'infinito6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando infinito6vs6',
  usage: 'infinito6vs6',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('infinito6vs6', m, ctx)
  }
}
