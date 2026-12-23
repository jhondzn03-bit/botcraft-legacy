import base from '../economia/balance.js'

export default {
  ...base,
  name: 'banco',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'balance' })
  }
}
