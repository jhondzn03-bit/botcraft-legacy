import { extraTools } from '../../lib/extra-tools.js'

export default {
  name: 'actualizacion',
  alias: [],
  category: 'herramientas',
  desc: 'Comando actualizacion',
  usage: 'actualizacion',
  cooldown: 4,
  async run(m, ctx) {
    return extraTools('actualizacion', m, ctx)
  }
}
