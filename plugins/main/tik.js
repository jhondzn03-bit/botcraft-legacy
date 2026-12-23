import base from '../descargas/tiktok.js'

export default {
  ...base,
  name: 'tik',
  alias: [],
  category: 'main',
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'tiktok' })
  }
}
