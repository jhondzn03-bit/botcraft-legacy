import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'freefire',
  alias: [],
  category: 'juegos',
  desc: 'Comando freefire',
  usage: 'freefire',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('freefire', m, ctx)
  }
}
