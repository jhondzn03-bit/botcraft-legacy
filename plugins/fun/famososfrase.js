import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'famososfrase',
  alias: [],
  category: 'fun',
  desc: 'Comando famososfrase',
  usage: 'famososfrase',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('famososfrase', m, ctx)
  }
}
