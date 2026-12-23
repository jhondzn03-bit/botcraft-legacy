import base from './redes.js'

export default {
  ...base,
  name: 'facebook',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'fb' })
  }
}
