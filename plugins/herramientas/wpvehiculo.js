import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'wpvehiculo',
  alias: [],
  category: 'herramientas',
  desc: 'Comando wpvehiculo',
  usage: 'wpvehiculo',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('wpvehiculo', m, ctx)
  }
}
