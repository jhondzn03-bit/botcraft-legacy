import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topfemboys',
  alias: [],
  category: 'fun',
  desc: 'Comando topfemboys',
  usage: 'topfemboys',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topfemboys', m, ctx)
  }
}
