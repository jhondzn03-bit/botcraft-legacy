import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'ttp5',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp5',
  usage: 'ttp5',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('ttp5', m, ctx)
  }
}
