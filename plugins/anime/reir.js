import { runAction } from '../../lib/actions.js'

export default {
  name: 'reir',
  alias: ["laugh","risa"],
  category: 'anime',
  desc: '😂 Reir — GIF animado',
  usage: 'reir',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('reir', m, ctx)
  }
}
