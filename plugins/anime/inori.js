import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'inori',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de inori',
  usage: 'inori',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('inori', m, ctx)
  }
}
