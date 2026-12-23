import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'animg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando animg',
  usage: 'animg',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('animg', m, ctx)
  }
}
