import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'getprofile',
  alias: [],
  category: 'herramientas',
  desc: 'Comando getprofile',
  usage: 'getprofile',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('getprofile', m, ctx)
  }
}
