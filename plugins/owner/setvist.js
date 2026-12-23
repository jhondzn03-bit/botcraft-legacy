import base from './autoread.js'

export default {
  ...base,
  name: 'setvist',
  alias: [],
  owner: true,
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'autoread' })
  }
}
