import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'fijar',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: fijar',
  usage: 'fijar',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('fijar', m, ctx)
  }
}
