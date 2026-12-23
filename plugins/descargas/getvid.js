import base from './video.js'

export default {
  ...base,
  name: 'getvid',
  alias: [],
  async run(m, ctx) {
    return base.run(m, { ...ctx, command: 'video' })
  }
}
