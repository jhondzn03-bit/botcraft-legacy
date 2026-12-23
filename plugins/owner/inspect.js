import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'inspect',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: inspect',
  usage: 'inspect',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('inspect', m, ctx)
  }
}
