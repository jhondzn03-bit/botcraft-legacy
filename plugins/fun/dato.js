import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'dato',
  alias: [],
  category: 'fun',
  desc: 'Comando dato',
  usage: 'dato',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('dato', m, ctx)
  }
}
