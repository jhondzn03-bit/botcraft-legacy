import base from './pin.js'

export default {
  ...base,
  name: 'pin2',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'pin' })
  }
}
