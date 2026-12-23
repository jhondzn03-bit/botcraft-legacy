import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topburros',
  alias: [],
  category: 'fun',
  desc: 'Comando topburros',
  usage: 'topburros',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topburros', m, ctx)
  }
}
