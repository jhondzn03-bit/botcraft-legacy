import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'feed',
  alias: [],
  category: 'economia',
  desc: 'Comando feed',
  usage: 'feed',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('feed', m, ctx)
  }
}
