import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'kaguya',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de kaguya',
  usage: 'kaguya',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('kaguya', m, ctx)
  }
}
