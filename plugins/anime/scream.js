import { runAction } from '../../lib/actions.js'

export default {
  name: 'scream',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: scream',
  usage: 'scream [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('scream', m, ctx)
  }
}
