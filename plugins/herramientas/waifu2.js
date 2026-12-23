import { runAction } from '../../lib/actions.js'

export default {
  name: 'waifu2',
  alias: [],
  category: 'herramientas',
  desc: 'Imagen aleatoria de waifu',
  usage: 'waifu2',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('waifu', m, ctx)
  }
}
