import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'cumplea',
  alias: [],
  category: 'fun',
  desc: 'Comando cumplea',
  usage: 'cumplea',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('cumplea', m, ctx)
  }
}
