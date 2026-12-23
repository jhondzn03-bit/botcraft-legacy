import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'venderpoke',
  alias: [],
  category: 'juegos',
  desc: 'Comando venderpoke',
  usage: 'venderpoke',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('venderpoke', m, ctx)
  }
}
