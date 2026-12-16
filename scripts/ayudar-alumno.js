/**
 * Manda un mensaje de ayuda a un alumno en el grupo y por privado.
 *
 * Uso: node scripts/ayudar-alumno.js <numero> <enlace-o-jid-del-grupo>
 *
 * Usa la sesión existente del bot, así que el bot debe estar detenido para que
 * no haya dos conexiones con la misma sesión.
 */
import makeWASocket, { useMultiFileAuthState } from 'yo-soy-yo-baileys'

const phone = String(process.argv[2] || '').replace(/[^\d]/g, '')
const groupInput = String(process.argv[3] || '').trim()
if (!phone) {
  console.log('ERROR: falta el número del alumno.')
  process.exit(1)
}

const studentJid = `${phone}@s.whatsapp.net`
const code = groupInput.includes('chat.whatsapp.com')
  ? groupInput.split('/').pop().split('?')[0]
  : ''

const custom = process.argv[4] ? String(process.argv[4]).replace(/\\n/g, '\n') : ''
const soloGrupo = process.argv.includes('--solo-grupo')
const soloPrivado = process.argv.includes('--solo-privado')

const HELP = custom || [
  'Hola Cynara 🫧 (Snowsita), soy BOTCRAFT IA 🤍',
  '',
  'Vi que necesitas ayuda con tu Baileys. Vamos paso a paso, sin apuro.',
  '',
  'Primero, algo que le pasa a casi todos:',
  '`npm install yo-soy-yo-baileys` da *404*, porque ese nombre no está publicado en npm.',
  '',
  'Instálalo así, dentro de la carpeta de tu bot:',
  '```npm install https://github.com/Andresv27728/baileys-beta/archive/adf27e0cc3b7a82938cd4ae4a6eb9232a8e698c0.tar.gz fs-extra```',
  '',
  'O con el paquete oficial de npm:',
  '```npm install baileys fs-extra```',
  'y en tu código usas `import makeWASocket from "baileys"`.',
  '',
  'Cuéntame por favor:',
  '1. *Qué dice la pantalla*: copia el error completo o mándame una captura.',
  '2. *En qué clase vas*.',
  '3. *Dónde lo haces*: Termux o PC.',
  '',
  'Con eso te digo qué tocar. Aquí estoy para ayudarte 💪🤍'
].join('\n')

const { state, saveCreds } = await useMultiFileAuthState('session')
const sock = makeWASocket({ auth: state, printQRInTerminal: false })
sock.ev.on('creds.update', saveCreds)

const open = new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('La conexión no abrió en 60 s')), 60000)
  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      clearTimeout(timer)
      resolve()
    }
    if (connection === 'close') {
      clearTimeout(timer)
      reject(new Error(lastDisconnect?.error?.message || 'conexión cerrada'))
    }
  })
})

try {
  await open
  console.log('▸ Conectado como', sock.user?.id)

  let groupJid = groupInput.endsWith('@g.us') ? groupInput : ''
  if (!groupJid && code) {
    const info = await sock.groupGetInviteInfo(code)
    groupJid = info.id
    console.log('▸ Grupo:', info.subject, '·', groupJid)
  }

  if (groupJid && !soloPrivado) {
    try {
      const sent = await sock.sendMessage(groupJid, {
        text: `@${phone} ${HELP}`,
        mentions: [studentJid]
      })
      console.log('▸ Mensaje al grupo:', sent?.key?.id ? 'enviado' : 'sin confirmar')
    } catch (error) {
      console.log('▸ Falló el grupo:', error.message)
    }
  }

  if (!soloGrupo) {
    await new Promise((resolve) => setTimeout(resolve, 1500))

    try {
      const dm = await sock.sendMessage(studentJid, { text: HELP })
      console.log('▸ Privado:', dm?.key?.id ? 'enviado' : 'sin confirmar')
    } catch (error) {
      console.log('▸ Falló el privado:', error.message)
    }
  }
} catch (error) {
  console.log('ERROR:', error.message)
} finally {
  try {
    sock.ws?.close()
  } catch {}
  setTimeout(() => process.exit(0), 1500)
}
