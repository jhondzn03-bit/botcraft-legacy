import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'girl',
  alias: [],
  category: 'herramientas',
  desc: 'Comando girl',
  usage: 'girl',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('girl', m, ctx)
  }
}
