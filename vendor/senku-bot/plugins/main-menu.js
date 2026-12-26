import moment from "moment-timezone"
import fetch from "node-fetch"
import { prepareWAMessageMedia, generateWAMessageFromContent } from "yo-soy-yo-baileys"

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

// Genera un contacto falso con miniatura
async function makeFkontak() {
  try {
    const res = await fetch('https://files.catbox.moe/kjg1hi.jpg')
    const thumb = Buffer.from(await res.arrayBuffer())
    return {
      key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Cuervo' },
      message: { locationMessage: { name: 'Cuervo Géminis 🐦‍⬛♊', jpegThumbnail: thumb } },
      participant: '0@s.whatsapp.net'
    }
  } catch {
    return null
  }
}

let handler = async (m, { conn, args, command }) => {
  try {
    global.namecanal = 'CUERVO GÉMINIS BOT 🐦‍⬛♊'
    global.canal = 'https://whatsapp.com/channel/0029Vb96OL1AjPXTNXiTxT47'
    global.idcanal = '120363399729727124@newsletter'

    const senkuVideos = [
      "https://files.catbox.moe/vgmwfj.mp4",
      "https://files.catbox.moe/vgmwfj.mp4"
    ]
    const randomVideo = senkuVideos[Math.floor(Math.random() * senkuVideos.length)]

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
    const mediaHeader = await prepareWAMessageMedia(
      { video: { url: randomVideo }, gifPlayback: false },
      { upload: conn.waUploadToServer }
    )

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
