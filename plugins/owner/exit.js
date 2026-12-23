import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'exit',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: exit',
  usage: 'exit',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('exit', m, ctx)
  }
}
