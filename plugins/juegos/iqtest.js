import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'iqtest',
  alias: [],
  category: 'juegos',
  desc: 'Comando iqtest',
  usage: 'iqtest',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('iqtest', m, ctx)
  }
}
