import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'sss',
  alias: [],
  category: 'stickers',
  desc: 'Comando sss',
  usage: 'sss',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('sss', m, ctx)
  }
}
