import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'discord',
  alias: [],
  category: 'juegos',
  desc: 'Comando discord',
  usage: 'discord',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('discord', m, ctx)
  }
}
