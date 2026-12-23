import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'miku',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de miku',
  usage: 'miku',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('miku', m, ctx)
  }
}
