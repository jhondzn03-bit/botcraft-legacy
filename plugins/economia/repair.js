import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'repair',
  alias: [],
  category: 'economia',
  desc: 'Comando repair',
  usage: 'repair',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('repair', m, ctx)
  }
}
