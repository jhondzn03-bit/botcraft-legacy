import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'okick',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: okick',
  usage: 'okick',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('okick', m, ctx)
  }
}
