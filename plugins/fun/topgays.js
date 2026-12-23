import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topgays',
  alias: [],
  category: 'fun',
  desc: 'Comando topgays',
  usage: 'topgays',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topgays', m, ctx)
  }
}
