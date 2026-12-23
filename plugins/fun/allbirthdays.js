import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'allbirthdays',
  alias: [],
  category: 'fun',
  desc: 'Comando allbirthdays',
  usage: 'allbirthdays',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('allbirthdays', m, ctx)
  }
}
