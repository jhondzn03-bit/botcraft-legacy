import { runAction } from '../../lib/actions.js'

export default {
  name: 'heat',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: heat',
  usage: 'heat [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('heat', m, ctx)
  }
}
