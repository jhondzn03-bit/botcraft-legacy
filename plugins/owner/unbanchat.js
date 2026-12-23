import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'unbanchat',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: unbanchat',
  usage: 'unbanchat',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('unbanchat', m, ctx)
  }
}
