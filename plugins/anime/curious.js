import { runAction } from '../../lib/actions.js'

export default {
  name: 'curious',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: curious',
  usage: 'curious [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('curious', m, ctx)
  }
}
