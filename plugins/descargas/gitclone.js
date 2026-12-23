import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'gitclone',
  alias: [],
  category: 'descargas',
  desc: 'Comando gitclone',
  usage: 'gitclone',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('gitclone', m, ctx)
  }
}
