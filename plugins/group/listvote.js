import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'listvote',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: listvote',
  usage: 'listvote',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('listvote', m, ctx)
  }
}
