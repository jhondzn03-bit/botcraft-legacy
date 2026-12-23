import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'semoji',
  alias: [],
  category: 'stickers',
  desc: 'Comando semoji',
  usage: 'semoji',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('semoji', m, ctx)
  }
}
