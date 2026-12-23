import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'vv2-6',
  alias: [],
  category: 'juegos',
  desc: 'Comando vv2-6',
  usage: 'vv2-6',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('vv2-6', m, ctx)
  }
}
