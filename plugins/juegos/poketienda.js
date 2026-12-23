import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'poketienda',
  alias: [],
  category: 'juegos',
  desc: 'Comando poketienda',
  usage: 'poketienda',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('poketienda', m, ctx)
  }
}
