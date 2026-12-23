import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'saveplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: saveplugin',
  usage: 'saveplugin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('saveplugin', m, ctx)
  }
}
