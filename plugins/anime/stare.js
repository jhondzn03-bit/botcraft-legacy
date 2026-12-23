import { runAction } from '../../lib/actions.js'

export default {
  name: 'stare',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: stare',
  usage: 'stare [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('stare', m, ctx)
  }
}
