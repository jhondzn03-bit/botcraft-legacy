import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'topfieles',
  alias: [],
  category: 'fun',
  desc: 'Comando topfieles',
  usage: 'topfieles',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('topfieles', m, ctx)
  }
}
