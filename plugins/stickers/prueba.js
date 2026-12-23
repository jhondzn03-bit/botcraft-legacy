import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'prueba',
  alias: [],
  category: 'stickers',
  desc: 'Comando prueba',
  usage: 'prueba',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('prueba', m, ctx)
  }
}
