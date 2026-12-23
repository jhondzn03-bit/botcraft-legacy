import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'dlmodlatest',
  alias: [],
  category: 'descargas',
  desc: 'Comando dlmodlatest',
  usage: 'dlmodlatest',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('dlmodlatest', m, ctx)
  }
}
