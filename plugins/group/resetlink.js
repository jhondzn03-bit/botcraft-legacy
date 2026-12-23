import base from './link.js'

export default {
  ...base,
  name: 'resetlink',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'revoke' })
  }
}
