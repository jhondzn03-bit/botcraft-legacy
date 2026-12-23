import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'addcookies',
  alias: [],
  category: 'economia',
  desc: 'Comando addcookies',
  usage: 'addcookies',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('addcookies', m, ctx)
  }
}
