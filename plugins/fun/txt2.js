import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'txt2',
  alias: [],
  category: 'fun',
  desc: 'Comando txt2',
  usage: 'txt2',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('txt2', m, ctx)
  }
}
