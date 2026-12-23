import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'sp',
  alias: [],
  category: 'stickers',
  desc: 'Comando sp',
  usage: 'sp',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('sp', m, ctx)
  }
}
