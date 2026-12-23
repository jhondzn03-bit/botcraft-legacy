import { runAction } from '../../lib/actions.js'

export default {
  name: 'sing',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: sing',
  usage: 'sing [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('sing', m, ctx)
  }
}
