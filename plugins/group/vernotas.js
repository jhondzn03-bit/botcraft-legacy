import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'vernotas',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: vernotas',
  usage: 'vernotas',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('vernotas', m, ctx)
  }
}
