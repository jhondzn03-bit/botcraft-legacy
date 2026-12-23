import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'ttp',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp',
  usage: 'ttp',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('ttp', m, ctx)
  }
}
