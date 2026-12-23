import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'cleartmp',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: cleartmp',
  usage: 'cleartmp',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('cleartmp', m, ctx)
  }
}
