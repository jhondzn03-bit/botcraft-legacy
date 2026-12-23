import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'tupai',
  alias: [],
  category: 'herramientas',
  desc: 'Comando tupai',
  usage: 'tupai',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('tupai', m, ctx)
  }
}
