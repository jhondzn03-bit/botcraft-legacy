import { runAction } from '../../lib/actions.js'

export default {
  name: 'bailar',
  alias: ["dance","baile"],
  category: 'anime',
  desc: '💃 Bailar — GIF animado',
  usage: 'bailar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('bailar', m, ctx)
  }
}
