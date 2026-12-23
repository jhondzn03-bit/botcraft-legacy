import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'fraseromantica',
  alias: [],
  category: 'fun',
  desc: 'Comando fraseromantica',
  usage: 'fraseromantica',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('fraseromantica', m, ctx)
  }
}
