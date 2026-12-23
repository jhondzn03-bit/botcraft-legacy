import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'copilot',
  alias: [],
  category: 'herramientas',
  desc: 'Comando copilot',
  usage: 'copilot',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('copilot', m, ctx)
  }
}
