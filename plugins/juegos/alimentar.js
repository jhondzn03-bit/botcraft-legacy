import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'alimentar',
  alias: [],
  category: 'juegos',
  desc: 'Comando alimentar',
  usage: 'alimentar',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('alimentar', m, ctx)
  }
}
