import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'stickersearch',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickersearch',
  usage: 'stickersearch',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('stickersearch', m, ctx)
  }
}
