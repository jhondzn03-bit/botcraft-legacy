import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'dungeon',
  alias: [],
  category: 'economia',
  desc: 'Comando dungeon',
  usage: 'dungeon',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('dungeon', m, ctx)
  }
}
