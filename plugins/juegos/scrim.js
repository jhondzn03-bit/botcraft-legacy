import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'scrim',
  alias: [],
  category: 'juegos',
  desc: 'Comando scrim',
  usage: 'scrim',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('scrim', m, ctx)
  }
}
