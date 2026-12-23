import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'delmeta',
  alias: [],
  category: 'stickers',
  desc: 'Comando delmeta',
  usage: 'delmeta',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('delmeta', m, ctx)
  }
}
