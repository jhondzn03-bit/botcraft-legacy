import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'yuki',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de yuki',
  usage: 'yuki',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('yuki', m, ctx)
  }
}
