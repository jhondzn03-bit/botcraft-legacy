import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'kaori',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de kaori',
  usage: 'kaori',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('kaori', m, ctx)
  }
}
