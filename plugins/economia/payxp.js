import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'payxp',
  alias: [],
  category: 'economia',
  desc: 'Comando payxp',
  usage: 'payxp',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('payxp', m, ctx)
  }
}
