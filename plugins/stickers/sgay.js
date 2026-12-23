import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'sgay',
  alias: [],
  category: 'stickers',
  desc: 'Comando sgay',
  usage: 'sgay',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('sgay', m, ctx)
  }
}
