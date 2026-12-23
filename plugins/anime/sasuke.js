import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'sasuke',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de sasuke',
  usage: 'sasuke',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('sasuke', m, ctx)
  }
}
