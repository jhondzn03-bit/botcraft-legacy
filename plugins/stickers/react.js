import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'react',
  alias: [],
  category: 'stickers',
  desc: 'Comando react',
  usage: 'react',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('react', m, ctx)
  }
}
