import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'logocorazon',
  alias: [],
  category: 'herramientas',
  desc: 'Comando logocorazon',
  usage: 'logocorazon',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('logocorazon', m, ctx)
  }
}
