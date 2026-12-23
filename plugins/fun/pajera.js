import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'pajera',
  alias: [],
  category: 'fun',
  desc: 'Comando pajera',
  usage: 'pajera',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('pajera', m, ctx)
  }
}
