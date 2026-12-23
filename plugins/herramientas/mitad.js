import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'mitad',
  alias: [],
  category: 'herramientas',
  desc: 'Comando mitad',
  usage: 'mitad',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('mitad', m, ctx)
  }
}
