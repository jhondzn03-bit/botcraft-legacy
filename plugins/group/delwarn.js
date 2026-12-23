import base from './warnings.js'

export default {
  ...base,
  name: 'delwarn',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'unwarn' })
  }
}
