import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'tovid',
  alias: [],
  category: 'stickers',
  desc: 'Comando tovid',
  usage: 'tovid',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('tovid', m, ctx)
  }
}
