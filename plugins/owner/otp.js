import base from './code.js'

export default {
  ...base,
  name: 'otp',
  alias: [],
  owner: true,
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'code' })
  }
}
