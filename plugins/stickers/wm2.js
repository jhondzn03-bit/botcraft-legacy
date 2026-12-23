import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'wm2',
  alias: [],
  category: 'stickers',
  desc: 'Comando wm2',
  usage: 'wm2',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('wm2', m, ctx)
  }
}
