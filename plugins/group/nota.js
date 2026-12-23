import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'nota',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: nota',
  usage: 'nota',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('nota', m, ctx)
  }
}
