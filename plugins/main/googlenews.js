import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'googlenews',
  alias: [],
  category: 'main',
  desc: 'Comando principal: googlenews',
  usage: 'googlenews',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('googlenews', m, ctx)
  }
}
