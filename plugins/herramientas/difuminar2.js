import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'difuminar2',
  alias: [],
  category: 'herramientas',
  desc: 'Comando difuminar2',
  usage: 'difuminar2',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('difuminar2', m, ctx)
  }
}
