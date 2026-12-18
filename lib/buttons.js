import config from '../config.js'

/**
 * Botones reales de WhatsApp.
 *
 * La conexión actual (Baileys multi-dispositivo) acepta `nativeFlow` con
 * botones `quick_reply` (id), `cta_url` (url) y `cta_copy` (copy); el mensaje
 * se genera como `interactiveMessage.nativeFlowMessage`. Si el servidor o el
 * cliente no los acepta, se cae a un mensaje normal con las opciones escritas.
 */
export const menuButtons = ({ prefix = '.', groupUrl = config.menu.groupUrl } = {}) => {
  const buttons = [{ text: '↩ Menú completo', id: `${prefix}menucat` }]
  if (groupUrl) buttons.push({ text: '↗ Grupo oficial', url: groupUrl })
  return buttons
}

export const supportsButtons = () => Boolean(config.menu.buttons)

export const quickButton = (text, id) => ({ text, id })
export const urlButton = (text, url) => ({ text, url })
export const copyButton = (text, copy) => ({ text, copy })

const fallbackLine = (button, prefix) => {
  if (button.copy) return `▸ ${button.text}: \`${String(button.copy).slice(0, 80)}\``
  if (button.url) return `▸ ${button.text}: ${button.url}`
  if (button.id) return `▸ ${button.text} → *${prefix}${button.id}*`
  return `▸ ${button.text}`
}

/**
 * Envía un mensaje con botones reales. Si no se pueden enviar, manda el texto
 * con las opciones escritas para que el usuario sepa qué hacer.
 */
export const sendButtons = async (
  conn,
  chat,
  { text, footer = `${config.botName} · v${config.version}`, buttons = [], quoted } = {}
) => {
  const prefix = config.prefix[0] || '.'
  const clean = (buttons || []).filter(Boolean).slice(0, 10)
  if (!conn) return null
  if (!clean.length || !supportsButtons()) {
    return conn.sendMessage(chat, { text }, { quoted })
  }
  try {
    return await conn.sendMessage(chat, { text, footer, nativeFlow: clean }, { quoted })
  } catch {
    const options = clean.map((button) => fallbackLine(button, prefix)).join('\n')
    return conn.sendMessage(chat, { text: `${text}\n\n${options}` }, { quoted })
  }
}

/**
 * Envía el menú como texto normal (siempre llega) y, aparte, un mensaje corto
 * con botones reales. Si el cliente no soporta botones, se ignora ese extra
 * pero el menú completo ya está entregado.
 */
export const sendMenu = async (conn, chat, text, { prefix = '.', quoted, buttons = true } = {}) => {
  const sent = await conn.sendMessage(chat, { text }, { quoted })

  if (buttons && supportsButtons()) {
    try {
      await conn.sendMessage(
        chat,
        {
          text: `${config.botEmoji} Atajos rápidos`,
          footer: `${config.botName} · v${config.version}`,
          nativeFlow: menuButtons({ prefix })
        },
        { quoted }
      )
    } catch {
      /* el menú de texto ya se envió: los botones son opcionales */
    }
  }

  return sent
}
