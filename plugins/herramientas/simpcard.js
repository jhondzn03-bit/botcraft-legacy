import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'simpcard',
  alias: [],
  category: 'herramientas',
  desc: 'Comando simpcard',
  usage: 'simpcard',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('simpcard', m, ctx)
  }
}
