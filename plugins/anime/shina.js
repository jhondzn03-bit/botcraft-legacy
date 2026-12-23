import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'shina',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de shina',
  usage: 'shina',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('shina', m, ctx)
  }
}
