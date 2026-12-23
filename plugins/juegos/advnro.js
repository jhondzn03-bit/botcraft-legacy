import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'advnro',
  alias: [],
  category: 'juegos',
  desc: 'Comando advnro',
  usage: 'advnro',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('advnro', m, ctx)
  }
}
