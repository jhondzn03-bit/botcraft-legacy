import base from './tiktok.js'

export default {
  ...base,
  name: 'tiktok2',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'tiktok' })
  }
}
