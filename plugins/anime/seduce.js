import { runAction } from '../../lib/actions.js'

export default {
  name: 'seduce',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: seduce',
  usage: 'seduce [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('seduce', m, ctx)
  }
}
