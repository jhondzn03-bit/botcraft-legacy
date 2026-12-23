import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'inventory',
  alias: [],
  category: 'economia',
  desc: 'Comando inventory',
  usage: 'inventory',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('inventory', m, ctx)
  }
}
