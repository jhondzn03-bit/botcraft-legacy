import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'setautor',
  alias: [],
  category: 'herramientas',
  desc: 'Comando setautor',
  usage: 'setautor',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('setautor', m, ctx)
  }
}
