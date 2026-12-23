import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'getexif',
  alias: [],
  category: 'stickers',
  desc: 'Comando getexif',
  usage: 'getexif',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('getexif', m, ctx)
  }
}
