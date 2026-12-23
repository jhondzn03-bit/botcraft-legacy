import { sendCharacter } from '../../lib/anime-characters.js'

export default {
  name: 'kotori',
  alias: [],
  category: 'anime',
  desc: 'Imagen aleatoria de kotori',
  usage: 'kotori',
  cooldown: 4,
  async run(m, ctx) {
    return sendCharacter('kotori', m, ctx)
  }
}
