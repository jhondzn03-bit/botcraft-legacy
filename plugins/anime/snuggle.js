import { runAction } from '../../lib/actions.js'

export default {
  name: 'snuggle',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: snuggle',
  usage: 'snuggle [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('snuggle', m, ctx)
  }
}
