import { extraOwner } from '../../lib/extra-owner.js'

export default {
  name: 'difusiongrupos',
  alias: [],
  category: 'owner',
  desc: 'Comando de owner: difusiongrupos',
  usage: 'difusiongrupos',
  owner: true,
  cooldown: 3,
  async run(m, ctx) {
    return extraOwner('difusiongrupos', m, ctx)
  }
}
