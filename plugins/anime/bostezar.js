import { runAction } from '../../lib/actions.js'

export default {
  name: 'bostezar',
  alias: ["yawn"],
  category: 'anime',
  desc: '🥱 Bostezar — GIF animado',
  usage: 'bostezar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('bostezar', m, ctx)
  }
}
