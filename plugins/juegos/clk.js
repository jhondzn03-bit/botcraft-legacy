import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'clk',
  alias: [],
  category: 'juegos',
  desc: 'Comando clk',
  usage: 'clk',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('clk', m, ctx)
  }
}
