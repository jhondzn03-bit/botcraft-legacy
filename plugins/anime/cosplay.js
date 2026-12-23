import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'cosplay',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de cosplay',
  usage: 'cosplay',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('cosplay', m, ctx)
  }
}
