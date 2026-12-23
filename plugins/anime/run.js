import { runAction } from '../../lib/actions.js'

export default {
  name: 'run',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: run',
  usage: 'run [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('run', m, ctx)
  }
}
