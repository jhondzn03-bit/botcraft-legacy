import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'delnota',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: delnota',
  usage: 'delnota',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('delnota', m, ctx)
  }
}
