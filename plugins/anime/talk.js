import { runAction } from '../../lib/actions.js'

export default {
  name: 'talk',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: talk',
  usage: 'talk [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('talk', m, ctx)
  }
}
