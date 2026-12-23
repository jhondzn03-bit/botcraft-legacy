import base from '../descargas/redes.js'

export default {
  ...base,
  name: 'insta',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'ig' })
  }
}
