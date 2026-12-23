import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'reverse',
  alias: [],
  category: 'herramientas',
  desc: 'Comando reverse',
  usage: 'reverse',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('reverse', m, ctx)
  }
}
