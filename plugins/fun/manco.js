import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'manco',
  alias: [],
  category: 'fun',
  desc: 'Comando manco',
  usage: 'manco',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('manco', m, ctx)
  }
}
