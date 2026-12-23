import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'naruto',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de naruto',
  usage: 'naruto',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('naruto', m, ctx)
  }
}
