import { runAction } from '../../lib/actions.js'

export default {
  name: 'trip',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: trip',
  usage: 'trip [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('trip', m, ctx)
  }
}
