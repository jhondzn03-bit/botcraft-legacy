import base from './extras.js'

export default {
  ...base,
  name: 'mining',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'minar' })
  }
}
