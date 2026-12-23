import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'antitraba',
  alias: [],
  category: 'herramientas',
  desc: 'Comando antitraba',
  usage: 'antitraba',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('antitraba', m, ctx)
  }
}
