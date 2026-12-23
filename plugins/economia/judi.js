import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'judi',
  alias: [],
  category: 'economia',
  desc: 'Comando judi',
  usage: 'judi',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('judi', m, ctx)
  }
}
