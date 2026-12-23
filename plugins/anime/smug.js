import { runAction } from '../../lib/actions.js'

export default {
  name: 'smug',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: smug',
  usage: 'smug [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('smug', m, ctx)
  }
}
