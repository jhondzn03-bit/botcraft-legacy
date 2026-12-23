import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'ayuzawa',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de ayuzawa',
  usage: 'ayuzawa',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('ayuzawa', m, ctx)
  }
}
