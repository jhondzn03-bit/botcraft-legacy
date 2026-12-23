import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'sakura',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de sakura',
  usage: 'sakura',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('sakura', m, ctx)
  }
}
