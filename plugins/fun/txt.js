import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'txt',
  alias: [],
  category: 'fun',
  desc: 'Comando txt',
  usage: 'txt',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('txt', m, ctx)
  }
}
