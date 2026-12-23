import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'evolucionar',
  alias: [],
  category: 'juegos',
  desc: 'Comando evolucionar',
  usage: 'evolucionar',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('evolucionar', m, ctx)
  }
}
