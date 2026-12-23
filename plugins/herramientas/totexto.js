import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'totexto',
  alias: [],
  category: 'herramientas',
  desc: 'Comando totexto',
  usage: 'totexto',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('totexto', m, ctx)
  }
}
