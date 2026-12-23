import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'addxp',
  alias: [],
  category: 'economia',
  desc: 'Comando addxp',
  usage: 'addxp',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('addxp', m, ctx)
  }
}
