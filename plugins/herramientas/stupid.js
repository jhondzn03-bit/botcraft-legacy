import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'stupid',
  alias: [],
  category: 'herramientas',
  desc: 'Comando stupid',
  usage: 'stupid',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('stupid', m, ctx)
  }
}
