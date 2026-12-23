import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'banchat',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: banchat',
  usage: 'banchat',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('banchat', m, ctx)
  }
}
