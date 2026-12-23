import base from '../owner/ban.js'

export default {
  ...base,
  name: 'blocklist',
  alias: [],
  category: 'main',
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'banlist' })
  }
}
