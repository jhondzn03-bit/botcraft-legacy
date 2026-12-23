import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'weekly',
  alias: [],
  category: 'economia',
  desc: 'Comando weekly',
  usage: 'weekly',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('weekly', m, ctx)
  }
}
