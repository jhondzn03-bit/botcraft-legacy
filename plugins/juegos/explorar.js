import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'explorar',
  alias: [],
  category: 'juegos',
  desc: 'Comando explorar',
  usage: 'explorar',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('explorar', m, ctx)
  }
}
