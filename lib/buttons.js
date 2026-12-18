import config from '../config.js'

/**
 * Botones reales de WhatsApp.
 *
 * La conexión actual (Baileys multi-dispositivo) acepta `nativeFlow` con
 * botones `quick_reply` y `cta_url`; el mensaje se genera como
 * `interactiveMessage.nativeFlowMessage`. Si el servidor o el cliente no los
 * aceptan, `sendMenu` cae a un mensaje normal sin simular botones con texto.
 */
export const menuButtons = ({ prefix = '.', groupUrl = config.menu.groupUrl } = {}) => {
  const buttons = [{ text: '↩ Menú completo', id: 'menucat' }]
  if (groupUrl) buttons.push({ text: '↗ Grupo oficial', url: groupUrl })
  return buttons
}

export const supportsButtons = () => Boolean(config.menu.buttons)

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
