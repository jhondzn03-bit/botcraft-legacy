import { extraMain } from '../../lib/extra-main.js'

export default {
  name: 'admin',
  alias: [],
  category: 'main',
  desc: 'Comando principal: admin',
  usage: 'admin',
  cooldown: 3,
  async run(m, ctx) {
    return extraMain('admin', m, ctx)
  }
}
