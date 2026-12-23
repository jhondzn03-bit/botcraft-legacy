import base from '../owner/setprefix.js'

export default {
  ...base,
  name: 'setprefixbot',
  alias: [],
  category: 'owner',
  owner: true,
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'setprefix' })
  }
}
