import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'stickerrandom',
  alias: [],
  category: 'stickers',
  desc: 'Comando stickerrandom',
  usage: 'stickerrandom',
  cooldown: 4,
  async run(m, ctx) {
    return extraStickers('stickerrandom', m, ctx)
  }
}
