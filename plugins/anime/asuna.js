import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'asuna',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de asuna',
  usage: 'asuna',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('asuna', m, ctx)
  }
}
