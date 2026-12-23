import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'nombreninja',
  alias: [],
  category: 'fun',
  desc: 'Comando nombreninja',
  usage: 'nombreninja',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('nombreninja', m, ctx)
  }
}
