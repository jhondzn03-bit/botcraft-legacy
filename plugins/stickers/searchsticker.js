import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'searchsticker',
  alias: [],
  category: 'stickers',
  desc: 'Comando searchsticker',
  usage: 'searchsticker',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('searchsticker', m, ctx)
  }
}
