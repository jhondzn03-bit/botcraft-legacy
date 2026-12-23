import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'robot',
  alias: [],
  category: 'herramientas',
  desc: 'Comando robot',
  usage: 'robot',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('robot', m, ctx)
  }
}
