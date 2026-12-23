import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'stickersus',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickersus',
  usage: 'stickersus',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('stickersus', m, ctx)
  }
}
