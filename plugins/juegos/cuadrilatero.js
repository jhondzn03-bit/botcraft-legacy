import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'cuadrilatero',
  alias: [],
  category: 'juegos',
  desc: 'Comando cuadrilatero',
  usage: 'cuadrilatero',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('cuadrilatero', m, ctx)
  }
}
