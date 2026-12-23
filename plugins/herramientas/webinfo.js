import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'webinfo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando webinfo',
  usage: 'webinfo',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('webinfo', m, ctx)
  }
}
