import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'encrypt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando encrypt',
  usage: 'encrypt',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('encrypt', m, ctx)
  }
}
