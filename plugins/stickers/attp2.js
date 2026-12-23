import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'attp2',
  alias: [],
  category: 'stickers',
  desc: 'Comando attp2',
  usage: 'attp2',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('attp2', m, ctx)
  }
}
