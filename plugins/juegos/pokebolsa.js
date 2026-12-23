import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'pokebolsa',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokebolsa',
  usage: 'pokebolsa',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('pokebolsa', m, ctx)
  }
}
