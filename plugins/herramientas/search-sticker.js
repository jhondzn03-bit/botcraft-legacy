import { extraStickers } from '../../lib/extra-stickers.js'

export default {
  name: 'search-sticker',
  alias: [],
  category: 'herramientas',
  desc: 'Busca y envía un sticker',
  usage: 'search-sticker <búsqueda>',
  cooldown: 5,
  async run(m, ctx) {
    return extraStickers('search-sticker', m, ctx)
  }
}
