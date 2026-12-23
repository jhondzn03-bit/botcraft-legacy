import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'stikertele',
  alias: [],
  category: 'stickers',
  desc: 'Comando stikertele',
  usage: 'stikertele',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('stikertele', m, ctx)
  }
}
