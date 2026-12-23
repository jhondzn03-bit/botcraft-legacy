import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wastalk',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wastalk',
  usage: 'wastalk',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wastalk', m, ctx)
  }
}
