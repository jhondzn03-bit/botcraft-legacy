import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'tf',
  alias: [],
  category: 'economia',
  desc: 'Comando tf',
  usage: 'tf',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('tf', m, ctx)
  }
}
