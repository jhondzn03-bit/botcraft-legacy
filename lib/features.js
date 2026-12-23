/**
 * Funciones que se activan o apagan por grupo con .on / .off.
 */
export const FEATURES = [
  {
    id: 'welcome',
    label: 'Welcome',
    emoji: '👋',
    aliases: ['bienvenida', 'bienvenidas'],
    desc: 'Solo las bienvenidas',
    get: (chat) => chat.welcome === true,
    set: (chat, value) => {
      chat.welcome = value
    }
  },
  {
    id: 'bye',
    label: 'Bye',
    emoji: '👋',
    aliases: ['goodbye', 'despedida', 'despedidas'],
    desc: 'Solo las despedidas',
    get: (chat) => chat.goodbye === true,
    set: (chat, value) => {
      chat.goodbye = value
    }
  },
  {
    id: 'antilink',
    label: 'Antilink',
    emoji: '🔗',
    aliases: ['antienlace'],
    desc: 'Elimina usuarios que mandan links de WhatsApp',
    get: (chat) => chat.antilink === true,
    set: (chat, value) => {
      chat.antilink = value
    }
  },
  {
    id: 'antispam',
    label: 'Antispam',
    emoji: '🛡️',
    aliases: ['antiflood'],
    desc: 'Controla el flood de mensajes',
    get: (chat) => chat.antispam === true,
    set: (chat, value) => {
      chat.antispam = value
    }
  },
  {
    id: 'antiarabes',
    label: 'Antiarabes',
    emoji: '🚫',
    aliases: ['anti252', 'anti+252'],
    desc: 'Elimina +252 cuando mandan mensajes en los grupos',
    get: (chat) => chat.antiarabes === true,
    set: (chat, value) => {
      chat.antiarabes = value
    }
  },
  {
    id: 'modoadmin',
    label: 'Modoadmin',
    emoji: '👮',
    aliases: ['onlyadmin', 'solo-admin'],
    desc: 'El bot solo funciona con administradores',
    get: (chat) => chat.onlyAdmin === true,
    set: (chat, value) => {
      chat.onlyAdmin = value
    }
  },
  {
    id: 'detect',
    label: 'Detect',
    emoji: '🔔',
    aliases: ['avisos', 'detectar'],
    desc: 'Avisos de cambios en el grupo (nombre y descripción)',
    get: (chat) => chat.detect === true,
    set: (chat, value) => {
      chat.detect = value
    }
  },
  {
    id: 'nsfw',
    label: 'Nsfw',
    emoji: '🔞',
    aliases: ['18', '+18', 'mayores'],
    desc: 'Funciones +18',
    get: (chat) => chat.nsfw === true,
    set: (chat, value) => {
      chat.nsfw = value
    }
  },
  {
    id: 'antiimg',
    label: 'Antiimagen',
    emoji: '🖼️',
    aliases: ['antiimagen', 'antiimage'],
    desc: 'Borra imágenes de miembros que no son admin',
    get: (chat) => chat.antiimg === true,
    set: (chat, value) => {
      chat.antiimg = value
    }
  },
  {
    id: 'antivideo',
    label: 'Antivideo',
    emoji: '🎬',
    aliases: ['antivideos'],
    desc: 'Borra videos de miembros que no son admin',
    get: (chat) => chat.antivideo === true,
    set: (chat, value) => {
      chat.antivideo = value
    }
  },
  {
    id: 'antiaudio',
    label: 'Antiaudio',
    emoji: '🔇',
    aliases: ['antiaudios', 'antivoz'],
    desc: 'Borra audios y notas de voz de miembros que no son admin',
    get: (chat) => chat.antiaudio === true,
    set: (chat, value) => {
      chat.antiaudio = value
    }
  },
  {
    id: 'antisticker',
    label: 'Antisticker',
    emoji: '🧩',
    aliases: ['antistickers', 'antipegatinas'],
    desc: 'Borra stickers de miembros que no son admin',
    get: (chat) => chat.antisticker === true,
    set: (chat, value) => {
      chat.antisticker = value
    }
  },
  {
    id: 'antidocument',
    label: 'Antidocumento',
    emoji: '📄',
    aliases: ['antidocumentos', 'antidoc'],
    desc: 'Borra documentos de miembros que no son admin',
    get: (chat) => chat.antidocument === true,
    set: (chat, value) => {
      chat.antidocument = value
    }
  },
  {
    id: 'anticontact',
    label: 'Anticontacto',
    emoji: '📇',
    aliases: ['anticontactos'],
    desc: 'Borra tarjetas de contacto de miembros que no son admin',
    get: (chat) => chat.anticontact === true,
    set: (chat, value) => {
      chat.anticontact = value
    }
  },
  {
    id: 'antimention',
    label: 'Antimención',
    emoji: '🔕',
    aliases: ['antimencion', 'antimentions'],
    desc: 'Borra mensajes que etiquetan a otros miembros',
    get: (chat) => chat.antimention === true,
    set: (chat, value) => {
      chat.antimention = value
    }
  },
  {
    id: 'antipalabra',
    label: 'Antipalabra',
    emoji: '🚫',
    aliases: ['antipalabras', 'antimalaspalabras'],
    desc: 'Borra mensajes con malas palabras',
    get: (chat) => chat.antipalabra === true,
    set: (chat, value) => {
      chat.antipalabra = value
    }
  },
  {
    id: 'antiprefijo',
    label: 'Antiprefijo',
    emoji: '⛔',
    aliases: ['antiprefijos'],
    desc: 'Borra mensajes que usan prefijos de otros bots',
    get: (chat) => chat.antiprefijo === true,
    set: (chat, value) => {
      chat.antiprefijo = value
    }
  },
  {
    id: 'anticaracter',
    label: 'Anticaracter',
    emoji: '🔣',
    aliases: ['anticaracteres'],
    desc: 'Borra mensajes con caracteres repetidos o spam de símbolos',
    get: (chat) => chat.anticaracter === true,
    set: (chat, value) => {
      chat.anticaracter = value
    }
  }
]

export const findFeature = (name = '') => {
  const value = String(name || '').trim().toLowerCase().replace(/^\./, '')
  if (!value) return null
  return (
    FEATURES.find((feature) => feature.id === value) ||
    FEATURES.find((feature) => feature.aliases.includes(value)) ||
    null
  )
}

export const featureHelp = (prefix = '.', chat = {}) =>
  [
    '🌱 *Debes especificar la función a encender/apagar*',
    '',
    `> Usa *${prefix}on* / *${prefix}off*`,
    '',
    `> Ejemplo: *${prefix}on welcome*`,
    '',
    '*Funciones:*',
    ...FEATURES.map(
      (feature) =>
        `- ${feature.label} ${feature.get(chat) ? '✅' : '❌'}\n> ${feature.desc}`
    )
  ].join('\n')
