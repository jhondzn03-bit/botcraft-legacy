import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'interna6vs6',
  alias: [],
  category: 'juegos',
  desc: 'Comando interna6vs6',
  usage: 'interna6vs6',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('interna6vs6', m, ctx)
  }
}
