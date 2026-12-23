import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'transf',
  alias: [],
  category: 'juegos',
  desc: 'Comando transf',
  usage: 'transf',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('transf', m, ctx)
  }
}
