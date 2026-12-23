import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'ip2',
  alias: [],
  category: 'herramientas',
  desc: 'Comando ip2',
  usage: 'ip2',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('ip2', m, ctx)
  }
}
