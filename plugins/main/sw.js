import base from '../admin/welcome.js'

export default {
  ...base,
  name: 'sw',
  alias: [],
  category: 'main',
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'setwelcome' })
  }
}
