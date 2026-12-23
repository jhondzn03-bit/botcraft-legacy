import base from './extras.js'

export default {
  ...base,
  name: 'levelup',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'vernivel' })
  }
}
