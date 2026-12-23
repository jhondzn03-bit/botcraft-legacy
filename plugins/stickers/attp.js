import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'attp',
  alias: [],
  category: 'stickers',
  desc: 'Comando attp',
  usage: 'attp',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('attp', m, ctx)
  }
}
