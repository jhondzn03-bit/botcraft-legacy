import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'ttp4',
  alias: [],
  category: 'stickers',
  desc: 'Comando ttp4',
  usage: 'ttp4',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('ttp4', m, ctx)
  }
}
