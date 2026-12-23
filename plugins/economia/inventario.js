import { extraEconomy } from '../../lib/extra-economy.js'

export default {
  name: 'inventario',
  alias: [],
  category: 'economia',
  desc: 'Comando inventario',
  usage: 'inventario',
  cooldown: 3,
  async run(m, ctx) {
    return extraEconomy('inventario', m, ctx)
  }
}
