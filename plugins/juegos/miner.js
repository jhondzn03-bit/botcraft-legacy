import { extraJuegos } from '../../lib/extra-juegos.js'

export default {
  name: 'miner',
  alias: [],
  category: 'juegos',
  desc: 'Comando miner',
  usage: 'miner',
  cooldown: 3,
  async run(m, ctx) {
    return extraJuegos('miner', m, ctx)
  }
}
