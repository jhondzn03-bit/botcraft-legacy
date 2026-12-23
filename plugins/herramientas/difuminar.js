import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'difuminar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando difuminar',
  usage: 'difuminar',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('difuminar', m, ctx)
  }
}
