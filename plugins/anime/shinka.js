import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'shinka',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de shinka',
  usage: 'shinka',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('shinka', m, ctx)
  }
}
