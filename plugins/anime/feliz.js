import { runAction } from '../../lib/actions.js'

export default {
  name: 'feliz',
  alias: ["happy","alegre"],
  category: 'anime',
  desc: '😄 Feliz — GIF animado',
  usage: 'feliz',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('feliz', m, ctx)
  }
}
