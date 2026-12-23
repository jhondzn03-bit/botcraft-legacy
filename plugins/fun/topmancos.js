import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topmancos',
  alias: [],
  category: 'fun',
  desc: 'Comando topmancos',
  usage: 'topmancos',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topmancos', m, ctx)
  }
}
