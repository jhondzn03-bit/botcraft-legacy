import { runAction } from '../../lib/actions.js'

export default {
  name: 'call',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: call',
  usage: 'call [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('call', m, ctx)
  }
}
