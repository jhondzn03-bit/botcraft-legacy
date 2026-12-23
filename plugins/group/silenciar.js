import base from './mute.js'

export default {
  ...base,
  name: 'silenciar',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
