import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'buyall',
  alias: [],
  category: 'economia',
  desc: 'Comando buyall',
  usage: 'buyall',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('buyall', m, ctx)
  }
}
