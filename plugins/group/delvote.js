import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'delvote',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: delvote',
  usage: 'delvote',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('delvote', m, ctx)
  }
}
