import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'reenviar',
  alias: [],
  category: 'herramientas',
  desc: 'Comando reenviar',
  usage: 'reenviar',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('reenviar', m, ctx)
  }
}
