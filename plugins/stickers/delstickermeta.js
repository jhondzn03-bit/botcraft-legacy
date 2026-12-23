import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'delstickermeta',
  alias: [],
  category: 'stickers',
  desc: 'Comando delstickermeta',
  usage: 'delstickermeta',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('delstickermeta', m, ctx)
  }
}
