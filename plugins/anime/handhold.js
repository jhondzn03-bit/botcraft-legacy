import { runAction } from '../../lib/actions.js'

export default {
  name: 'handhold',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: handhold',
  usage: 'handhold [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('handhold', m, ctx)
  }
}
