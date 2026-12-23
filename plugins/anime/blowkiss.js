import { runAction } from '../../lib/actions.js'

export default {
  name: 'blowkiss',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: blowkiss',
  usage: 'blowkiss [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('blowkiss', m, ctx)
  }
}
