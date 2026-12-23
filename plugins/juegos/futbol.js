import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'futbol',
  alias: [],
  category: 'juegos',
  desc: 'Comando futbol',
  usage: 'futbol',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('futbol', m, ctx)
  }
}
