import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'menubienvenidas',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: menubienvenidas',
  usage: 'menubienvenidas',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('menubienvenidas', m, ctx)
  }
}
