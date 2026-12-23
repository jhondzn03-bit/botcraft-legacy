import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'pokebatalla',
  alias: [],
  category: 'juegos',
  desc: 'Comando pokebatalla',
  usage: 'pokebatalla',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('pokebatalla', m, ctx)
  }
}
