import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'dlmodapk',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlmodapk',
  usage: 'dlmodapk',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('dlmodapk', m, ctx)
  }
}
