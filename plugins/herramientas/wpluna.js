import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpluna',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpluna',
  usage: 'wpluna',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpluna', m, ctx)
  }
}
