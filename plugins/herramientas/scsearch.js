import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'scsearch',
  alias: [],
  category: 'herramientas',
  desc: 'Comando scsearch',
  usage: 'scsearch',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('scsearch', m, ctx)
  }
}
