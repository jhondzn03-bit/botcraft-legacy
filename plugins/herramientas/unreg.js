import base from '../economia/extras.js'

export default {
  ...base,
  name: 'unreg',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'delreg' })
  }
}
