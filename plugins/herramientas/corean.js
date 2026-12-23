import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'corean',
  alias: [],
  category: 'herramientas',
  desc: 'Comando corean',
  usage: 'corean',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('corean', m, ctx)
  }
}
