import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'deep',
  alias: [],
  category: 'herramientas',
  desc: 'Comando deep',
  usage: 'deep',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('deep', m, ctx)
  }
}
