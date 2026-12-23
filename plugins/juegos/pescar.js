import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'pescar',
  alias: [],
  category: 'juegos',
  desc: 'Comando pescar',
  usage: 'pescar',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('pescar', m, ctx)
  }
}
