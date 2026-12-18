import crypto from 'crypto'
import config from '../../config.js'

const FIRST = ['juan', 'maria', 'carlos', 'sofia', 'diego', 'laura', 'luis', 'ana', 'jose', 'camila', 'miguel', 'valeria', 'alejandro', 'daniela', 'sebastian', 'elena']
const LAST = ['perez', 'lopez', 'garcia', 'martinez', 'hernandez', 'ramirez', 'torres', 'flores', 'castillo', 'morales', 'reyes', 'cruz', 'vargas', 'romero']
const SYMBOLS = '!@#$%&*?'

const pick = (list) => list[crypto.randomInt(0, list.length)]

const cleanName = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .slice(0, 24)

const randomPassword = (length = 14) => {
  const letters = 'abcdefghijkmnopqrstuvwxyz'
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const digits = '23456789'
  const all = letters + upper + digits + SYMBOLS
  const pool = [pick([...upper]), pick([...lower()]), pick([...digits]), pick([...SYMBOLS])]
  while (pool.length < length) pool.push(all[crypto.randomInt(0, all.length)])
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1)
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.join('')
}

const lower = () => 'abcdefghijkmnopqrstuvwxyz'

/** Genera un correo tipo Gmail y una contraseña segura. */
export const generateGmail = (input = '') => {
  const custom = cleanName(input).replace(/^\.+|\.+$/g, '')
  let username
  if (custom) {
    username = custom.includes('.') ? custom : `${custom}.${pick(LAST)}${crypto.randomInt(10, 999)}`
  } else {
    username = `${pick(FIRST)}.${pick(LAST)}${crypto.randomInt(10, 999)}`
  }
  username = username.slice(0, 30)
  return {
    email: `${username}@gmail.com`,
    username,
    password: randomPassword(14)
  }
}

const sendInteractive = async (conn, m, text, buttons) => {
  try {
    await conn.sendMessage(
      m.chat,
      { text, footer: `${config.botName} · v${config.version}`, nativeFlow: buttons },
      { quoted: m.raw }
    )
    return true
  } catch {
    await conn.sendMessage(m.chat, { text }, { quoted: m.raw })
    return false
  }
}

export default {
  name: 'creargmail',
  alias: ['gmail', 'crearcorreo', 'generargmail', 'correo'],
  category: 'herramientas',
  desc: 'Genera un correo Gmail y una contraseña segura con botones para copiar',
  usage: 'creargmail [nombre] [contraseña]',
  cooldown: 5,
  async run(m, { text, conn }) {
    const parts = String(text || '').trim().split(/\s+/).filter(Boolean)
    const data = generateGmail(parts[0] || '')
    if (parts.length > 1) data.password = parts.slice(1).join(' ').slice(0, 64)
    const body = [
      `📧 *${config.botName}* — Gmail listo para crear`,
      '',
      `👤 *Usuario*: ${data.username}`,
      `📮 *Correo*: ${data.email}`,
      `🔑 *Contraseña*: ${data.password}`,
      '',
      '⚠️ Google no permite crear cuentas automáticamente con un bot.',
      'Copia los datos y úsalos en el registro de Gmail:',
      'https://accounts.google.com/signup',
      '',
      '📋 Usa los botones de abajo para copiar el correo o la contraseña.'
    ].join('\n')

    const buttons = [
      { text: '📋 Copiar correo', copy: data.email },
      { text: '📋 Copiar contraseña', copy: data.password },
      { text: '🌐 Abrir Gmail', url: 'https://accounts.google.com/signup/v2/createaccount?flowName=GlifWebSignIn&flowEntry=SignUp' }
    ]
    await sendInteractive(conn, m, body, buttons)
  }
}
