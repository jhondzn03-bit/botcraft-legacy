import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'leavegcall',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: leavegcall',
  usage: 'leavegcall',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('leavegcall', m, ctx)
  }
}
