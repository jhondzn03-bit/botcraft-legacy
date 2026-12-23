import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'gen',
  alias: [],
  category: 'herramientas',
  desc: 'Comando gen',
  usage: 'gen',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('gen', m, ctx)
  }
}
