import base from './delete.js'

export default {
  ...base,
  name: 'clear',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
