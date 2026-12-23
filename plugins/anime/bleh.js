import { runAction } from '../../lib/actions.js'

export default {
  name: 'bleh',
  alias: [],
  category: 'anime',
  desc: 'Acción de anime: bleh',
  usage: 'bleh [@usuario]',
  cooldown: 4,
  async run(m, ctx) {
    return runAction('bleh', m, ctx)
  }
}
