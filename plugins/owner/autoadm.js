import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'autoadm',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: autoadm',
  usage: 'autoadm',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('autoadm', m, ctx)
  }
}
