import { runAction } from '../../lib/actions.js'

export default {
  name: 'sniff',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: sniff',
  usage: 'sniff [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('sniff', m, ctx)
  }
}
