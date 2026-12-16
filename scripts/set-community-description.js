/**
 * Pone la descripción de la comunidad de programación en un grupo.
 *
 * Uso: node scripts/set-community-description.js <enlace-o-código> [--texto academia]
 *
 * Usa la sesión existente del bot, así que el bot debe estar detenido para que
 * no haya dos conexiones con la misma sesión.
 */
import makeWASocket, { useMultiFileAuthState } from 'yo-soy-yo-baileys'
import config from '../config.js'
import { participantMatches } from '../lib/functions.js'
import {
  buildCommunityDescription,
  buildStudentsDescription
} from '../lib/community.js'

const input = process.argv[2] || 'https://chat.whatsapp.com/KfdcYnWMbsmCKPP0WArDHP'
const preset = process.argv.includes('academia') ? buildStudentsDescription : buildCommunityDescription
const description = preset(config.prefix[0] || '.')
const code = String(input).split('/').pop().split('?')[0]

const { state, saveCreds } = await useMultiFileAuthState(config.sessionDir)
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

  const info = await sock.groupGetInviteInfo(code)
  console.log('▸ Grupo:', info.subject, '·', info.id, '·', info.size, 'miembros')

  let jid = info.id
  try {
    const joined = await sock.groupAcceptInvite(code)
    if (joined) {
      jid = joined
      console.log('▸ El bot se unió al grupo')
      await new Promise((resolve) => setTimeout(resolve, 2000))
    }
  } catch (error) {
    console.log('▸ No hizo falta unirse:', error.message)
  }

  const metadata = await sock.groupMetadata(jid)
  const me = metadata.participants.find((participant) =>
    participantMatches(participant, sock.user?.id)
  )
  if (!me) {
    console.log('▸ Participantes vistos:', metadata.participants.map((p) => p.id).join(', '))
    console.log('▸ Mi id:', sock.user?.id, '· LID:', sock.user?.lid)
  }

  console.log('▸ Mi rol:', me?.admin || 'participante')
  console.log('▸ Descripción actual:', metadata.desc ? `"${metadata.desc.slice(0, 80)}..."` : '(vacía)')

  if (!me) {
    console.log('NO_MIEMBRO: el bot no está en el grupo y no pudo entrar.')
  } else if (!me.admin) {
    console.log('NO_ADMIN: el bot debe ser administrador para cambiar la descripción.')
    console.log('--- TEXTO PARA PEGAR ---')
    console.log(description)
    console.log('--- FIN ---')
  } else {
    await sock.groupUpdateDescription(jid, description)
    console.log('OK: descripción actualizada.')
    console.log('--- TEXTO ---')
    console.log(description)
    console.log('--- FIN ---')
  }
} catch (error) {
  console.log('ERROR:', error.message)
} finally {
  try {
    sock.ws?.close()
  } catch {}
  setTimeout(() => process.exit(0), 1500)
}
