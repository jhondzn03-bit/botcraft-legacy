import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'sfimg',
  alias: [],
  category: 'herramientas',
  desc: 'Comando sfimg',
  usage: 'sfimg',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('sfimg', m, ctx)
  }
}
