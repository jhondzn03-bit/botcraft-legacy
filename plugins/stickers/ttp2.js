import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'ttp2',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp2',
  usage: 'ttp2',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('ttp2', m, ctx)
  }
}
