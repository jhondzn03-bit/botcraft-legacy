import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'monthly',
  alias: [],
  category: 'economia',
  desc: 'Comando monthly',
  usage: 'monthly',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('monthly', m, ctx)
  }
}
