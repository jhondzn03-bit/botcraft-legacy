import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'craft',
  alias: [],
  category: 'economia',
  desc: 'Comando craft',
  usage: 'craft',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('craft', m, ctx)
  }
}
