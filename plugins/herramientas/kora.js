import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'kora',
  alias: [],
  category: 'herramientas',
  desc: 'Comando kora',
  usage: 'kora',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('kora', m, ctx)
  }
}
