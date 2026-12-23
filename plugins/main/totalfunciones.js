import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'totalfunciones',
  alias: [],
  category: 'main',
  desc: 'Comando principal: totalfunciones',
  usage: 'totalfunciones',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('totalfunciones', m, ctx)
  }
}
