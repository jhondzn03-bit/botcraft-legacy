import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logokaneki',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logokaneki',
  usage: 'logokaneki',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logokaneki', m, ctx)
  }
}
