import { runAction } from '../../lib/actions.js'

export default {
  name: 'draw',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: draw',
  usage: 'draw [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('draw', m, ctx)
  }
}
