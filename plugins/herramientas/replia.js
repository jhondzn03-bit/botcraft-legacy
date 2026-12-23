import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'replia',
  alias: [],
  category: 'herramientas',
  desc: 'Comando replia',
  usage: 'replia',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('replia', m, ctx)
  }
}
