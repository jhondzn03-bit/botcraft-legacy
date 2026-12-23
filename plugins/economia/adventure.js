import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'adventure',
  alias: [],
  category: 'economia',
  desc: 'Comando adventure',
  usage: 'adventure',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('adventure', m, ctx)
  }
}
