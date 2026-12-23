import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'lockcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: lockcmd',
  usage: 'lockcmd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('lockcmd', m, ctx)
  }
}
