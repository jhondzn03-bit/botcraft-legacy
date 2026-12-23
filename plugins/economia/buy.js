import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'buy',
  alias: [],
  category: 'economia',
  desc: 'Comando buy',
  usage: 'buy',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('buy', m, ctx)
  }
}
