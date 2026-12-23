import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'formarpareja',
  alias: [],
  category: 'fun',
  desc: 'Comando formarpareja',
  usage: 'formarpareja',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('formarpareja', m, ctx)
  }
}
