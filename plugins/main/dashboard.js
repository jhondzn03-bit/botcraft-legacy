import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'dashboard',
  alias: [],
  category: 'main',
  desc: 'Comando principal: dashboard',
  usage: 'dashboard',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('dashboard', m, ctx)
  }
}
