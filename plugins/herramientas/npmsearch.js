import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'npmsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando npmsearch',
  usage: 'npmsearch',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('npmsearch', m, ctx)
  }
}
