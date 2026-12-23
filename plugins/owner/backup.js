import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'backup',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: backup',
  usage: 'backup',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('backup', m, ctx)
  }
}
