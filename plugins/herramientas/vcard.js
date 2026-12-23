import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'vcard',
  alias: [],
  category: 'herramientas',
  desc: 'Comando vcard',
  usage: 'vcard',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('vcard', m, ctx)
  }
}
