import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'id',
  alias: [],
  category: 'herramientas',
  desc: 'Comando id',
  usage: 'id',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('id', m, ctx)
  }
}
