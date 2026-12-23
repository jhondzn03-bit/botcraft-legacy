import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'pensamiento',
  alias: [],
  category: 'fun',
  desc: 'Comando pensamiento',
  usage: 'pensamiento',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('pensamiento', m, ctx)
  }
}
