import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'suitpvp',
  alias: [],
  category: 'juegos',
  desc: 'Comando suitpvp',
  usage: 'suitpvp',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('suitpvp', m, ctx)
  }
}
