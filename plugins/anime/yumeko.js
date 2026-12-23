import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'yumeko',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de yumeko',
  usage: 'yumeko',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('yumeko', m, ctx)
  }
}
