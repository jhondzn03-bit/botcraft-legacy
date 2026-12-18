import { toggleFeature } from './on.js'

export default {
  name: 'off',
  alias: ['disable', 'desactivar', 'apagar'],
  category: 'admin',
  desc: 'Apaga funciones del grupo (welcome, bye, antilink, antiarabes, modoadmin, detect, nsfw)',
  usage: 'off <función>',
  admin: true,
  group: true,
  cooldown: 3,
  async run(m, context) {
    return toggleFeature(m, context)
  }
}
