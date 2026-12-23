import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'upgrade',
  alias: [],
  category: 'economia',
  desc: 'Comando upgrade',
  usage: 'upgrade',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('upgrade', m, ctx)
  }
}
