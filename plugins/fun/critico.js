import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'critico',
  alias: [],
  category: 'fun',
  desc: 'Comando critico',
  usage: 'critico',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('critico', m, ctx)
  }
}
