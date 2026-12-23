import base from './balance.js'

export default {
  ...base,
  name: 'bal',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'balance' })
  }
}
