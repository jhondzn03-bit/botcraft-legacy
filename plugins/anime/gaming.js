import { runAction } from '../../lib/actions.js'

export default {
  name: 'gaming',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: gaming',
  usage: 'gaming [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('gaming', m, ctx)
  }
}
