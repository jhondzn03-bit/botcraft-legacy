import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'reunionstaff',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: reunionstaff',
  usage: 'reunionstaff',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('reunionstaff', m, ctx)
  }
}
