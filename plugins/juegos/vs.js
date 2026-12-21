import { VS_COMMANDS, createVs, registerBoard, renderVs } from '../../lib/vs.js'

export default {
  name: '4vs4',
  alias: VS_COMMANDS.filter((command) => command !== '4vs4'),
  category: 'juegos',
  desc: 'Abre una lista de vs (4vs4, 6vs6, 12vs12, vsfem, vsmixto…) con horarios y escuadras',
  usage: '4vs4 5:00 clk',
  cooldown: 5,
  async run(m, { command, text, conn, metadata }) {
    const active = createVs(m.chat, command, text, m, metadata)
    const { text: body, mentions } = renderVs(active)
    const sent = await conn.sendMessage(m.chat, { text: body, mentions }, { quoted: m.raw })
    if (sent?.key?.id) {
      active.messageId = sent.key.id
      registerBoard(sent.key.id, m.chat)
    }
    return sent
  }
}
