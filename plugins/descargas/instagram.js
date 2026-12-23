import base from './redes.js'

export default {
  ...base,
  name: 'instagram',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'ig' })
  }
}
