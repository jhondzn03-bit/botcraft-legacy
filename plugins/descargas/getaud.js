import base from './play.js'

export default {
  ...base,
  name: 'getaud',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'play' })
  }
}
