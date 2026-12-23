import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logololi',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logololi',
  usage: 'logololi',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logololi', m, ctx)
  }
}
