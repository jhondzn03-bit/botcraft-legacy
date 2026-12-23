import { runAction } from '../../lib/actions.js'

export default {
  name: 'pout',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: pout',
  usage: 'pout [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('pout', m, ctx)
  }
}
