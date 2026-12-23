import { runAction } from '../../lib/actions.js'

export default {
  name: 'push',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: push',
  usage: 'push [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('push', m, ctx)
  }
}
