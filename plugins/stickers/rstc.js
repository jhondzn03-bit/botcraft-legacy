import rstc from '../../lib/rstc.cjs'

const UNDO = new Set(['unrstc', 'rstcundo', 'hapusrstc', 'delrstc'])

export default {
  name: 'rstc',
  alias: ['reactstc', 'unrstc', 'rstcundo', 'hapusrstc', 'delrstc'],
  category: 'stickers',
  desc: 'Reacciona a los mensajes con stickers (y administra la lista)',
  usage: 'rstc (responde al mensaje) · rstc help · unrstc (responde al mensaje)',
  owner: true,
  cooldown: 0,
  async run(m, { conn, args, command }) {
    rstc.hook(conn)
    const used = String(command || '').toLowerCase()
    if (UNDO.has(used)) return rstc.unrstc(conn, m.raw, args)
    const fixed = rstc.rewriteArgs(args || [])
    if (!fixed) {
      return conn.sendMessage(m.chat, { text: rstc.USAGE }, { quoted: m.raw })
    }
    return rstc.rstcMain(conn, m.raw, fixed)
  }
}
