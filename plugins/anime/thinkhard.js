import { runAction } from '../../lib/actions.js'

export default {
  name: 'thinkhard',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: thinkhard',
  usage: 'thinkhard [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('thinkhard', m, ctx)
  }
}
