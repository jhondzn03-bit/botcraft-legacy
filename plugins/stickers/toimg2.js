import base from './toimg.js'

export default {
  ...base,
  name: 'toimg2',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'toimg' })
  }
}
