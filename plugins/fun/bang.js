import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'bang',
  alias: [],
  category: 'fun',
  desc: 'Comando bang',
  usage: 'bang',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('bang', m, ctx)
  }
}
