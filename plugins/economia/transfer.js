import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'transfer',
  alias: [],
  category: 'economia',
  desc: 'Comando transfer',
  usage: 'transfer',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('transfer', m, ctx)
  }
}
