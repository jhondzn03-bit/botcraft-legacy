import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'interna',
  alias: [],
  category: 'juegos',
  desc: 'Comando interna',
  usage: 'interna',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('interna', m, ctx)
  }
}
