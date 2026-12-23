import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ssimg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ssimg',
  usage: 'ssimg',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ssimg', m, ctx)
  }
}
