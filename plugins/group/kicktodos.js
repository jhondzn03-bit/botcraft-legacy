import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'kicktodos',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: kicktodos',
  usage: 'kicktodos',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('kicktodos', m, ctx)
  }
}
