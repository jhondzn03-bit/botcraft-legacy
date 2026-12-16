import { handleSpam, startSpamScheduler } from '../../lib/spam.js'

/** Separa el subcomando y el resto conservando saltos de línea y espacios. */
const parseRest = (body = '', prefix = '') => {
  let text = String(body || '').trim()
  if (prefix && text.startsWith(prefix)) text = text.slice(prefix.length)
  else if (/^[!/.#]/.test(text)) text = text.slice(1)
  text = text.trim()
  const afterCmd = text.replace(/^\S+\s*/, '')
  const match = afterCmd.match(/^(\S+)(?:\s+([\s\S]*))?$/)
  const tail = match?.[2] || ''
  return {
    sub: match?.[1] || '',
    rest: tail.replace(/^\s+/, ''),
    args: tail.split(/\s+/).filter(Boolean)
  }
}

export default {
  name: 'spam',
  alias: ['spamsparky', 'sparky', 'maxiklean'],
  category: 'owner',
  desc: 'SPAM SPARKY: anuncios y campañas para grupos autorizados',
  usage: 'spam ayuda',
  owner: true,
  cooldown: 2,
  async run(m, ctx) {
    startSpamScheduler()
    const { sub, rest, args } = parseRest(m.body, ctx.prefix)
    return handleSpam(m, {
      sub,
      rest,
      args,
      conn: ctx.conn,
      prefix: ctx.prefix,
      isOwner: ctx.isOwner
    })
  }
}
