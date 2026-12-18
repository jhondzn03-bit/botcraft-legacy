import { runAction } from '../../lib/actions.js'

export default {
  name: 'enojado',
  alias: ["angry","enojada","enojo"],
  category: 'anime',
  desc: '😠 Enojado — GIF animado',
  usage: 'enojado',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('enojado', m, ctx)
  }
}
