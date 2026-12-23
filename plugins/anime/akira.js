import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'akira',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de akira',
  usage: 'akira',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('akira', m, ctx)
  }
}
