import { extraFun } from '../../lib/extra-fun.js'

export default {
  name: 'personalidad',
  alias: [],
  category: 'fun',
  desc: 'Comando personalidad',
  usage: 'personalidad',
  cooldown: 3,
  async run(m, ctx) {
    return extraFun('personalidad', m, ctx)
  }
}
