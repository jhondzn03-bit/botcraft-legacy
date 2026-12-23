import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'setchattime',
  alias: [],
  category: 'herramientas',
  desc: 'Comando setchattime',
  usage: 'setchattime',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('setchattime', m, ctx)
  }
}
