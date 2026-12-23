import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'sc',
  alias: [],
  category: 'descargas',
  desc: 'Comando sc',
  usage: 'sc',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('sc', m, ctx)
  }
}
