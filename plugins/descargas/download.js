import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'download',
  alias: [],
  category: 'descargas',
  desc: 'Comando download',
  usage: 'download',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('download', m, ctx)
  }
}
