import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'biblioteca',
  alias: [],
  category: 'descargas',
  desc: 'Comando biblioteca',
  usage: 'biblioteca',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('biblioteca', m, ctx)
  }
}
