import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'devote',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: devote',
  usage: 'devote',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('devote', m, ctx)
  }
}
