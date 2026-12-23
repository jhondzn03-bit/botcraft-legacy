import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topmachos',
  alias: [],
  category: 'fun',
  desc: 'Comando topmachos',
  usage: 'topmachos',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topmachos', m, ctx)
  }
}
