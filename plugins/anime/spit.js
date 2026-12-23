import { runAction } from '../../lib/actions.js'

export default {
  name: 'spit',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: spit',
  usage: 'spit [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('spit', m, ctx)
  }
}
