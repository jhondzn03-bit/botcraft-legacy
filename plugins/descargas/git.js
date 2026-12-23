import { extraDownloads } from '../../lib/extra-downloads.js'

export default {
  name: 'git',
  alias: [],
  category: 'descargas',
  desc: 'Comando git',
  usage: 'git',
  cooldown: 8,
  async run(m, ctx) {
    return extraDownloads('git', m, ctx)
  }
}
