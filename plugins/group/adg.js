import base from './admins.js'

export default {
  ...base,
  name: 'adg',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
