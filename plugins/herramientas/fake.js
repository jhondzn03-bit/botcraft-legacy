import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'fake',
  alias: [],
  category: 'herramientas',
  desc: 'Comando fake',
  usage: 'fake',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('fake', m, ctx)
  }
}
