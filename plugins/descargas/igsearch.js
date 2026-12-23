import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'igsearch',
  alias: [],
  category: 'descargas',
  desc: 'Comando igsearch',
  usage: 'igsearch',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('igsearch', m, ctx)
  }
}
