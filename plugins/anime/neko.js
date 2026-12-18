import { runAction } from '../../lib/actions.js'

export default {
  name: 'neko',
  alias: ["gatoanime"],
  category: 'anime',
  desc: '🐱 Neko — GIF animado',
  usage: 'neko',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('neko', m, ctx)
  }
}
