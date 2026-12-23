import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'gruposofc',
  alias: [],
  category: 'main',
  desc: 'Comando principal: gruposofc',
  usage: 'gruposofc',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('gruposofc', m, ctx)
  }
}
