import { runAction } from '../../lib/actions.js'

export default {
  name: 'peek',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: peek',
  usage: 'peek [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('peek', m, ctx)
  }
}
