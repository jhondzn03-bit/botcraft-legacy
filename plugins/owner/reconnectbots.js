import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'reconnectbots',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: reconnectbots',
  usage: 'reconnectbots',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('reconnectbots', m, ctx)
  }
}
