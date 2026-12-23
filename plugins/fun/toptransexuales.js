import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'toptransexuales',
  alias: [],
  category: 'fun',
  desc: 'Comando toptransexuales',
  usage: 'toptransexuales',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('toptransexuales', m, ctx)
  }
}
