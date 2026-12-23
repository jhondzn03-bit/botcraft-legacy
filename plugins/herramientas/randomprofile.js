import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'randomprofile',
  alias: [],
  category: 'herramientas',
  desc: 'Comando randomprofile',
  usage: 'randomprofile',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('randomprofile', m, ctx)
  }
}
