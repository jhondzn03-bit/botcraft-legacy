import base from './owner.js'

export default {
  ...base,
  name: 'due',
  alias: [],
  category: 'main',
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
