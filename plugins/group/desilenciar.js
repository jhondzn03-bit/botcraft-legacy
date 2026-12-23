import base from './unmute.js'

export default {
  ...base,
  name: 'desilenciar',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
