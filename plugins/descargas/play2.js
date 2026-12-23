import base from './video.js'

export default {
  ...base,
  name: 'play2',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'video' })
  }
}
