import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'elaina',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de elaina',
  usage: 'elaina',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('elaina', m, ctx)
  }
}
