import base from './subject.js'

export default {
  ...base,
  name: 'namegp',
  alias: [],
  async run(m, ctx) {
    return base.run(m, ctx)
  }
}
