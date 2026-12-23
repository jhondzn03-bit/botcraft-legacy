import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'trigger',
  alias: [],
  category: 'stickers',
  desc: 'Comando trigger',
  usage: 'trigger',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('trigger', m, ctx)
  }
}
