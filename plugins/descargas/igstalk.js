import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'igstalk',
  alias: [],
  category: 'descargas',
  desc: 'Comando igstalk',
  usage: 'igstalk',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('igstalk', m, ctx)
  }
}
