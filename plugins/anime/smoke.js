import { runAction } from '../../lib/actions.js'

export default {
  name: 'smoke',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: smoke',
  usage: 'smoke [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('smoke', m, ctx)
  }
}
