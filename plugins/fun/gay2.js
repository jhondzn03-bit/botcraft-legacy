import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'gay2',
  alias: [],
  category: 'fun',
  desc: 'Comando gay2',
  usage: 'gay2',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('gay2', m, ctx)
  }
}
