import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'gacha',
  alias: [],
  category: 'economia',
  desc: 'Comando gacha',
  usage: 'gacha',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('gacha', m, ctx)
  }
}
