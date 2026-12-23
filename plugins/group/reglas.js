import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'reglas',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: reglas',
  usage: 'reglas',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('reglas', m, ctx)
  }
}
