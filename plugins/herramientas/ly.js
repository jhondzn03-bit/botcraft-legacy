import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ly',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ly',
  usage: 'ly',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ly', m, ctx)
  }
}
