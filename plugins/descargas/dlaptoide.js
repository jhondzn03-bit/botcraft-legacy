import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'dlaptoide',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlaptoide',
  usage: 'dlaptoide',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('dlaptoide', m, ctx)
  }
}
