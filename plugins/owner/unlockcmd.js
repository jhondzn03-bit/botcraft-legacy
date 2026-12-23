import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'unlockcmd',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: unlockcmd',
  usage: 'unlockcmd',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('unlockcmd', m, ctx)
  }
}
