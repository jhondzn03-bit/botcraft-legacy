import base from './vv.js'

export default {
  ...base,
  name: 'readvo',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'vv' })
  }
}
