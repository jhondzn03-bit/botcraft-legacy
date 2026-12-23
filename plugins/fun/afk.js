import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'afk',
  alias: [],
  category: 'fun',
  desc: 'Comando afk',
  usage: 'afk',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('afk', m, ctx)
  }
}
