import base from './clima.js'

export default {
  ...base,
  name: 'temp',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'clima' })
  }
}
