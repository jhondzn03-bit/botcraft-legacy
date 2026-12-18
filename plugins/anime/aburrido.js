import { runAction } from '../../lib/actions.js'

export default {
  name: 'aburrido',
  alias: ["bored","aburrida"],
  category: 'anime',
  desc: '🥱 Aburrido — GIF animado',
  usage: 'aburrido',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('aburrido', m, ctx)
  }
}
