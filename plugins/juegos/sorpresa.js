import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'sorpresa',
  alias: [],
  category: 'juegos',
  desc: 'Comando sorpresa',
  usage: 'sorpresa',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('sorpresa', m, ctx)
  }
}
