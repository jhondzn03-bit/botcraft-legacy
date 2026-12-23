import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'paycookies',
  alias: [],
  category: 'economia',
  desc: 'Comando paycookies',
  usage: 'paycookies',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('paycookies', m, ctx)
  }
}
