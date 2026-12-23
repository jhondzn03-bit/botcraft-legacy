import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'stickers',
  alias: [],
  category: 'main',
  desc: 'Comando principal: stickers',
  usage: 'stickers',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('stickers', m, ctx)
  }
}
