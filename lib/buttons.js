import config from '../config.js'
import { generateWAMessageFromContent } from 'yo-soy-yo-baileys'

/**
 * Botones reales de WhatsApp.
 *
 * La conexión actual (Baileys multi-dispositivo) acepta `nativeFlow` con
 * botones `quick_reply` (id), `cta_url` (url), `cta_call` (call) y `cta_copy`
 * (copy). El mensaje se arma como `interactiveMessage` y se envía con
 * `relayMessage` y el nodo `biz`; si se manda junto a `text` con
 * `sendMessage`, WhatsApp entrega solo el texto y descarta los botones.
 * Si el servidor o el cliente no los acepta, se cae a un mensaje normal con
 * las opciones escritas.
 */
export const menuButtons = ({
  prefix = '.',
  groupUrl = config.menu.groupUrl,
  channelUrl = config.menu.channelUrl
} = {}) => {
  const buttons = [{ text: '↩ Menú completo', id: `${prefix}menucat` }]
  if (channelUrl) buttons.push({ text: '↗ Canal oficial', url: channelUrl })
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
  if (button.sections) return `▸ ${button.text}: elige una opción de la lista`
  return `▸ ${button.text}`
}

const toNativeButton = (button) => {
  if (button.copy) {
    return {
      name: 'cta_copy',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Copiar',
        copy_code: String(button.copy)
      })
    }
  }
  if (button.url) {
    return {
      name: 'cta_url',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Abrir',
        url: button.url,
        merchant_url: button.url,
        webview_interaction: false
      })
    }
  }
  if (button.call) {
    return {
      name: 'cta_call',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || 'Llamar',
        phone_number: button.call
      })
    }
  }
  if (button.id) {
    return {
      name: 'quick_reply',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || '',
        id: button.id
      })
    }
  }
  if (button.sections) {
    return {
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        display_text: button.text || button.title || 'Seleccionar',
        title: button.title || button.text || 'Seleccionar',
        sections: button.sections
      })
    }
  }
  return null
}

const bizNode = (buttons) => {
  const names = new Set(buttons.map((button) => button.name))
  return {
    tag: 'biz',
    attrs: {},
    content: [
      {
        tag: 'interactive',
        attrs: { type: 'native_flow', v: '1' },
        content: [{ tag: 'native_flow', attrs: { v: '9', name: names.size === 1 ? buttons[0].name : 'mixed' } }]
      }
    ]
  }
}

/**
 * Envía un mensaje interactivo con botones reales. En conexiones reales usa
 * `relayMessage` con el mensaje interactivo limpio; en conexiones de prueba o
 * antiguas (sin relayMessage) usa `sendMessage` con `nativeFlow`.
 */
export const sendFlow = async (conn, chat, { text, footer = '', buttons = [], quoted, mentions = [] } = {}) => {
  const nativeButtons = (buttons || []).map(toNativeButton).filter(Boolean)
  if (!conn) throw new Error('sin conexión')
  if (!nativeButtons.length) throw new Error('sin botones')

  if (typeof conn.relayMessage === 'function' && conn.user?.id) {
    const interactiveMessage = {
      body: { text: text || '' },
      footer: { text: footer || '' },
      header: { title: '', subtitle: '', hasMediaAttachment: false },
      nativeFlowMessage: { buttons: nativeButtons, messageParamsJson: '{}' }
    }
    if (mentions && mentions.length) {
      interactiveMessage.contextInfo = { mentionedJid: mentions }
    }
    const msg = generateWAMessageFromContent(
      chat,
      { interactiveMessage },
      { quoted, userJid: conn.user.id }
    )
    await conn.relayMessage(chat, msg.message, {
      messageId: msg.key.id,
      additionalNodes: [bizNode(nativeButtons)]
    })
    return msg
  }

  return await conn.sendMessage(chat, { text, footer, nativeFlow: buttons }, { quoted })
}

/**
 * Envía un mensaje con botones reales. Si no se pueden enviar, manda el texto
 * con las opciones escritas para que el usuario sepa qué hacer.
 */
export const sendButtons = async (
  conn,
  chat,
  { text, footer = `${config.botName} · v${config.version}`, buttons = [], quoted, mentions = [] } = {}
) => {
  const prefix = config.prefix[0] || '.'
  const clean = (buttons || []).filter(Boolean).slice(0, 10)
  if (!conn) return null
  if (!clean.length || !supportsButtons()) {
    return conn.sendMessage(chat, { text, ...(mentions.length ? { mentions } : {}) }, { quoted })
  }
  try {
    return await sendFlow(conn, chat, { text, footer, buttons: clean, quoted, mentions })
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
      await sendFlow(conn, chat, {
        text: `${config.botEmoji} Atajos rápidos`,
        footer: `${config.botName} · v${config.version}`,
        buttons: menuButtons({ prefix }),
        quoted
      })
    } catch {
      /* el menú de texto ya se envió: los botones son opcionales */
    }
  }

  return sent
}
