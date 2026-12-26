import moment from "moment-timezone"
import { prepareWAMessageMedia, generateWAMessageFromContent } from "yo-soy-yo-baileys"
import { statusCard } from "../../../lib/buttons.js"
import { getMenuVideo } from "../../../lib/banner.js"

// Bordes aleatorios negros de Cuervo Géminis
const blackBorders = [
  "🖤🐦‍⬛♊🌑🕶️",
  "🐦‍⬛♊🖤🐈‍⬛🌑",
  "♊🖤🌑🦇🐦‍⬛",
  "🕶️🐦‍⬛🖤♊⚫",
  "🐈‍⬛🖤♊🐦‍⬛🦇",
  "⚫🖤🐦‍⬛♊🕷️"
]

function randomBorder() {
  return blackBorders[Math.floor(Math.random() * blackBorders.length)]
}

// Contacto falso con la tarjeta de estado (cuervo sobre luna roja)
async function makeFkontak() {
  try {
    return await statusCard()
  } catch {
    return null
  }
}

let handler = async (m, { conn, args, command }) => {
  try {
    global.namecanal = 'CUERVO GÉMINIS BOT 🐦‍⬛♊'
    global.canal = 'https://whatsapp.com/channel/0029Vb96OL1AjPXTNXiTxT47'
    global.idcanal = '120363399729727124@newsletter'

    // Vídeo local de 2 min con voz y música; si falta, usa el de respaldo.
    const localVideo = await getMenuVideo()
    const videoContent = localVideo || {
      video: { url: "https://files.catbox.moe/vgmwfj.mp4" },
      gifPlayback: false
    }

    const fkontak = (await makeFkontak()) || m

    // 📚 CATEGORÍAS
    let categories = {}
    const seenCmds = new Set()
    Object.values(global.plugins)
      .filter(p => p?.help)
      .forEach(plugin => {
        let tags = plugin.tags || ['Otros']
        const cmds = plugin.help.map(h => h.split(' ')[0]).filter((c) => {
          if (!c || seenCmds.has(c)) return false
          seenCmds.add(c)
          return true
        })
        for (let tag of tags) {
          if (!categories[tag]) categories[tag] = []
          categories[tag].push(...cmds)
        }
      })

    // ❄️ Categoría seleccionada
    if (args[0] && categories[args[0]]) {
      let comandos = categories[args[0]]
        .map(cmd => ` *${cmd}*`)
        .join('\n')

      let text = `${randomBorder()}\n *${global.botname || 'CUERVO GÉMINIS BOT 🐦‍⬛♊'}*\n${randomBorder()}

🖤 *Categoría:* ${args[0]}
♊ *Comandos disponibles:*

${comandos || 'No hay comandos en esta categoría.'}

${randomBorder()}`

      await conn.sendMessage(m.chat, { text }, { quoted: fkontak })
      return
    }

    // 🕒 Datos del sistema
    let uptimeSec = process.uptime()
    let h = Math.floor(uptimeSec / 3600)
    let mnt = Math.floor((uptimeSec % 3600) / 60)
    let s = Math.floor(uptimeSec % 60)
    let uptimeStr = `${h}h ${mnt}m ${s}s`

    let botName = global.botname || "CUERVO GÉMINIS BOT 🐦‍⬛♊"
    let rolBot = conn.user.jid === global.conn.user.jid
      ? "🐦‍⬛ 𝔅𝔬𝔱 𝔓𝔯𝔦𝔫𝔠𝔦𝔭𝔞𝔩"
      : "🐈‍⬛ 𝒮𝓊𝒷 𝐵𝑜𝓉"

    // CABECERA NEGRA DE CUERVO GÉMINIS
    const border = randomBorder()
    const headerText = `${border}
*CUERVO GÉMINIS BOT 🐦‍⬛♊*
${border}

🖤 *Bot:* ${botName}
♊ *Rol:* ${rolBot}
🌑 *Uptime:* ${uptimeStr}
🕶️ *Hora:* ${moment.tz('America/Bogota').format('HH:mm:ss')}
🗓️ *Fecha:* ${moment.tz('America/Bogota').format('DD/MM/YYYY')}

⚫ *Canal:* ${global.namecanal}
⛓️ ${global.canal}
${border}`

    // VIDEO
    const mediaHeader = await prepareWAMessageMedia(videoContent, {
      upload: conn.waUploadToServer
    })

    // 📂 Lista de categorías
    const rows = Object.keys(categories).map(cat => ({
      title: `🖤 ${cat}`,
      description: `Comandos de ${cat} en Cuervo Géminis`,
      id: `.menu ${cat}`
    }))

    const interactiveMessage = {
      body: { text: `${headerText}\n\n *Elige una categoría para continuar:*` },
      footer: { text: "🖤 CUERVO GÉMINIS BOT 🐦‍⬛♊" },
      header: {
        title: " MENÚ PRINCIPAL",
        hasMediaAttachment: true,
        videoMessage: mediaHeader.videoMessage
      },
      nativeFlowMessage: {
        buttons: [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: " Categorías disponibles",
              sections: [{ title: " CUERVO GÉMINIS", rows }]
            })
          }
        ],
        messageParamsJson: ""
      }
    }

    const msgSend = generateWAMessageFromContent(
      m.chat,
      { viewOnceMessage: { message: { interactiveMessage } } },
      { userJid: conn.user.jid, quoted: fkontak }
    )

    await conn.relayMessage(m.chat, msgSend.message, { messageId: msgSend.key.id })
  } catch (e) {
    console.error(e)
    m.reply("🖤 Error.")
  }
}

handler.command = /^menu$/i
export default handler
