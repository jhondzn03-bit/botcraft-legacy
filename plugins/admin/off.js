import config from '../../config.js'
import { featureHelp } from '../../lib/features.js'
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
    if (!String(context.args?.[0] || context.text || '').trim()) {
      return m.reply(featureHelp(context.prefix || config.prefix[0] || '.', context.chat || {}))
    }
    return toggleFeature(m, context)
  }
}
