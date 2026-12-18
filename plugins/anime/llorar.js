import { runAction } from '../../lib/actions.js'

export default {
  name: 'llorar',
  alias: ["cry","llanto"],
  category: 'anime',
  desc: '😢 Llorar — GIF animado',
  usage: 'llorar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('llorar', m, ctx)
  }
}
