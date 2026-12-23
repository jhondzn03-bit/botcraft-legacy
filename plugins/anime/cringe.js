import { runAction } from '../../lib/actions.js'

export default {
  name: 'cringe',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: cringe',
  usage: 'cringe [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('cringe', m, ctx)
  }
}
