import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'document',
  alias: [],
  category: 'herramientas',
  desc: 'Comando document',
  usage: 'document',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('document', m, ctx)
  }
}
