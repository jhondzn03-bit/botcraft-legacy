import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpgaming',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpgaming',
  usage: 'wpgaming',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpgaming', m, ctx)
  }
}
