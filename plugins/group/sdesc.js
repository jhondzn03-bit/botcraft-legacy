import base from './desc.js'

export default {
  ...base,
  name: 'sdesc',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
