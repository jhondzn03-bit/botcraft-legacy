import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'creategroup',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: creategroup',
  usage: 'creategroup',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('creategroup', m, ctx)
  }
}
