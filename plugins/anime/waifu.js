import { runAction } from '../../lib/actions.js'

export default {
  name: 'waifu',
  alias: ["husbando"],
  category: 'anime',
  desc: '🌸 Waifu — GIF animado',
  usage: 'waifu',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('waifu', m, ctx)
  }
}
