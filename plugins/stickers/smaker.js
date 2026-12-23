import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'smaker',
  alias: [],
  category: 'stickers',
  desc: 'Comando smaker',
  usage: 'smaker',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('smaker', m, ctx)
  }
}
