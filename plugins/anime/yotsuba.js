import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'yotsuba',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de yotsuba',
  usage: 'yotsuba',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('yotsuba', m, ctx)
  }
}
