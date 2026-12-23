import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'girls',
  alias: [],
  category: 'herramientas',
  desc: 'Comando girls',
  usage: 'girls',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('girls', m, ctx)
  }
}
