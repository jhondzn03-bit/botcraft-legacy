import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topfeos',
  alias: [],
  category: 'fun',
  desc: 'Comando topfeos',
  usage: 'topfeos',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topfeos', m, ctx)
  }
}
