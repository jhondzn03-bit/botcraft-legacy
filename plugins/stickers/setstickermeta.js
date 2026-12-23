import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'setstickermeta',
  alias: [],
  category: 'stickers',
  desc: 'Comando setstickermeta',
  usage: 'setstickermeta',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('setstickermeta', m, ctx)
  }
}
