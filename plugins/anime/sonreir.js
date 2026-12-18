import { runAction } from '../../lib/actions.js'

export default {
  name: 'sonreir',
  alias: ["smile","sonrisa"],
  category: 'anime',
  desc: '😊 Sonreir — GIF animado',
  usage: 'sonreir',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('sonreir', m, ctx)
  }
}
