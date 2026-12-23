import { runAction } from '../../lib/actions.js'

export default {
  name: 'kisscheek',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: kisscheek',
  usage: 'kisscheek [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('kisscheek', m, ctx)
  }
}
