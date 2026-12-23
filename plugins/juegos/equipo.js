import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'equipo',
  alias: [],
  category: 'juegos',
  desc: 'Comando equipo',
  usage: 'equipo',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('equipo', m, ctx)
  }
}
