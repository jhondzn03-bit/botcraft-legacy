import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'pokemon',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokemon',
  usage: 'pokemon',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('pokemon', m, ctx)
  }
}
