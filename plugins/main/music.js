import base from '../descargas/play.js'

export default {
  ...base,
  name: 'music',
  alias: [],
  category: 'main',
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'play' })
  }
}
