import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'bomba',
  alias: [],
  category: 'juegos',
  desc: 'Comando bomba',
  usage: 'bomba',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('bomba', m, ctx)
  }
}
