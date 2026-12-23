import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'shizuka',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de shizuka',
  usage: 'shizuka',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('shizuka', m, ctx)
  }
}
