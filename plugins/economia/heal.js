import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'heal',
  alias: [],
  category: 'economia',
  desc: 'Comando heal',
  usage: 'heal',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('heal', m, ctx)
  }
}
