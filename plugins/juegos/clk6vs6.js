import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'clk6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando clk6vs6',
  usage: 'clk6vs6',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('clk6vs6', m, ctx)
  }
}
