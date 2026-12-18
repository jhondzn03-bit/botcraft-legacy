import { runAction } from '../../lib/actions.js'

export default {
  name: 'pensar',
  alias: ["think","pensando"],
  category: 'anime',
  desc: '🤔 Pensar — GIF animado',
  usage: 'pensar',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('pensar', m, ctx)
  }
}
