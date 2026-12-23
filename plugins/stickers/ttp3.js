import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'ttp3',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp3',
  usage: 'ttp3',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('ttp3', m, ctx)
  }
}
