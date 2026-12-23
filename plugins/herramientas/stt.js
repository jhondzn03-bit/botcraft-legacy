import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'stt',
  alias: [],
  category: 'herramientas',
  desc: 'Comando stt',
  usage: 'stt',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('stt', m, ctx)
  }
}
