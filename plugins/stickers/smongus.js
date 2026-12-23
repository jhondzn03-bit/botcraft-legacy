import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'smongus',
  alias: [],
  category: 'stickers',
  desc: 'Comando smongus',
  usage: 'smongus',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('smongus', m, ctx)
  }
}
