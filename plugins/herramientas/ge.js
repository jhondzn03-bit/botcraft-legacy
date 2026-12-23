import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ge',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ge',
  usage: 'ge',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ge', m, ctx)
  }
}
