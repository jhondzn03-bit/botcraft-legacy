import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'pdf',
  alias: [],
  category: 'herramientas',
  desc: 'Comando pdf',
  usage: 'pdf',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('pdf', m, ctx)
  }
}
