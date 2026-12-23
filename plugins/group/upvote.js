import { extraGroup } from '../../lib/extra-group.js'

export default {
  name: 'upvote',
  alias: [],
  category: 'group',
  desc: 'Comando de grupo: upvote',
  usage: 'upvote',
  group: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraGroup('upvote', m, ctx)
  }
}
