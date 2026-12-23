import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'planeta',
  alias: [],
  category: 'herramientas',
  desc: 'Comando planeta',
  usage: 'planeta',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('planeta', m, ctx)
  }
}
