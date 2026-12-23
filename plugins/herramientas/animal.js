import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'animal',
  alias: [],
  category: 'herramientas',
  desc: 'Comando animal',
  usage: 'animal',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('animal', m, ctx)
  }
}
