import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'petshop',
  alias: [],
  category: 'economia',
  desc: 'Comando petshop',
  usage: 'petshop',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('petshop', m, ctx)
  }
}
