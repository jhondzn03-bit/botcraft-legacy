import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'savecontact',
  alias: [],
  category: 'herramientas',
  desc: 'Comando savecontact',
  usage: 'savecontact',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('savecontact', m, ctx)
  }
}
