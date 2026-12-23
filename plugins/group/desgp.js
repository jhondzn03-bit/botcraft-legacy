import base from '../admin/welcome.js'

export default {
  ...base,
  name: 'desgp',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'goodbye' })
  }
}
