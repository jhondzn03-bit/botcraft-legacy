import { runAction } from '../../lib/actions.js'

export default {
  name: 'cold',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: cold',
  usage: 'cold [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('cold', m, ctx)
  }
}
