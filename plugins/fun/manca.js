import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'manca',
  alias: [],
  category: 'fun',
  desc: 'Comando manca',
  usage: 'manca',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('manca', m, ctx)
  }
}
