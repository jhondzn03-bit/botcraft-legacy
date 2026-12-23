import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'st',
  alias: [],
  category: 'stickers',
  desc: 'Comando st',
  usage: 'st',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('st', m, ctx)
  }
}
