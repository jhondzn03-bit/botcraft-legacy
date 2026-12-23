import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpcat',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpcat',
  usage: 'wpcat',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpcat', m, ctx)
  }
}
