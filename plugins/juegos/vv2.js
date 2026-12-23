import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'vv2',
  alias: [],
  category: 'juegos',
  desc: 'Comando vv2',
  usage: 'vv2',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('vv2', m, ctx)
  }
}
