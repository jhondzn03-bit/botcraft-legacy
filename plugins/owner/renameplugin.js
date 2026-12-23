import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'renameplugin',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: renameplugin',
  usage: 'renameplugin',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('renameplugin', m, ctx)
  }
}
