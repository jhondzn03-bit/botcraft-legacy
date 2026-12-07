import {
  forwardViewOnceMessage,
  getViewOnceContent,
  isViewOnceMessage
} from 'yo-soy-yo-baileys'
import config from '../../config.js'

const TYPE_EMOJI = {
  image: '🖼️',
  video: '🎬',
  audio: '🎙️',
  document: '📄',
  sticker: '🧩'
}

const toJid = (value = '') => {
  const clean = String(value).trim()
  if (/^\d{8,}@s\.whatsapp\.net$/.test(clean)) return clean
  const digits = clean.replace(/\D/g, '')
  if (digits.length >= 8 && digits.length <= 15) return `${digits}@s.whatsapp.net`
  return null
}

export default {
  name: 'vv',
  alias: ['ver', 'viewonce', 'antiver', 'fw'],
  category: 'herramientas',
  desc: 'Reenvía un mensaje de "ver una vez" para que se pueda ver otra vez',
  usage: 'vv (responde al mensaje) · vv 503xxxxxxx (lo manda a ese chat)',
  cooldown: 8,
  async run(m, { args, conn }) {
    const quoted = m.quoted
    if (!quoted?.message) {
      return m.reply(
        [
          `👁️ *${config.botName}* — Ver una vez`,
          '',
          'Responde al mensaje de *ver una vez* con:',
          '',
          `▸ *#vv* → lo reenvía aquí mismo`,
          `▸ *#vv 50312345678* → lo reenvía a ese chat`,
          '',
          '_También sirve con fotos, videos, audios o documentos normales._'
        ].join('\n')
      )
    }

    const content = quoted.message
    const extracted = getViewOnceContent(content)
    if (!extracted) {
      return m.reply('❌ Ese mensaje no tiene imagen, video, audio, documento ni sticker que reenviar.')
    }

    const target = (args[0] && toJid(args[0])) || m.chat
    if (args[0] && !toJid(args[0])) {
      return m.reply(`❌ Número inválido: *${args[0]}*\nUsa el formato *#vv 50312345678*.`)
    }

    const key = {
      remoteJid: m.chat,
      fromMe: Boolean(quoted.fromMe),
      id: quoted.id,
      ...(m.isGroup ? { participant: quoted.sender } : {})
    }

    const caption = [
      `${TYPE_EMOJI[extracted.type] || '📩'} *Ver una vez* · ${config.botName}`,
      isViewOnceMessage(content) ? '_Mensaje efímero reenviado_' : ''
    ]
      .filter(Boolean)
      .join('\n')

    try {
      const result = await forwardViewOnceMessage(
        conn,
        { key, message: content },
        target,
        {
          quoted: target === m.chat ? m.raw : undefined,
          caption
        }
      )

      if (target !== m.chat) {
        await m.reply(`✅ Enviado a *${target.split('@')[0]}* (${result.type}).`)
      }
      return result
    } catch (error) {
      // Respaldo: si el reenvío nativo falla, se descarga y se manda igual.
      try {
        const buffer = await quoted.download()
        const payload = { [extracted.type]: buffer, caption }
        if (extracted.type === 'document') {
          payload.mimetype = extracted.media?.mimetype || 'application/octet-stream'
          payload.fileName = extracted.media?.fileName || 'archivo'
        }
        await conn.sendMessage(target, payload, target === m.chat ? { quoted: m.raw } : {})
        return { type: extracted.type, fallback: true }
      } catch {
        return m.reply(`❌ No pude reenviar el mensaje: ${error?.message || 'error desconocido'}`)
      }
    }
  }
}
