import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'simular',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: simular',
  usage: 'simular',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('simular', m, ctx)
  }
}
