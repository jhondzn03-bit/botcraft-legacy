import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'tutu',
  alias: [],
  category: 'stickers',
  desc: 'Comando tutu',
  usage: 'tutu',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('tutu', m, ctx)
  }
}
