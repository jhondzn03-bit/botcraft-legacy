import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topfracasados',
  alias: [],
  category: 'fun',
  desc: 'Comando topfracasados',
  usage: 'topfracasados',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topfracasados', m, ctx)
  }
}
