import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'aptoide',
  alias: [],
  category: 'descargas',
  desc: 'Comando aptoide',
  usage: 'aptoide',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('aptoide', m, ctx)
  }
}
