import base from '../herramientas/removebg.js'

export default {
  ...base,
  name: 'sremovebg',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'removebg' })
  }
}
