import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'iss',
  alias: [],
  category: 'herramientas',
  desc: 'Comando iss',
  usage: 'iss',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('iss', m, ctx)
  }
}
