import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topinfieles',
  alias: [],
  category: 'fun',
  desc: 'Comando topinfieles',
  usage: 'topinfieles',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topinfieles', m, ctx)
  }
}
