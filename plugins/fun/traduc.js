import base from '../herramientas/translate.js'

export default {
  ...base,
  name: 'traduc',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'translate' })
  }
}
