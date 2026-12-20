import fs from 'fs-extra'
import path from 'path'
import config from '../../config.js'
import { CATEGORIES, categoryIds, getPlugin, getPluginList } from '../../lib/plugins.js'
import { openUploadSession } from '../../lib/file-upload.js'

const COPY_MAX = 3000

const SIMPLE_TEMPLATE = [
  'export default {',
  "  name: 'hola',",
  "  alias: ['hi'],",
  "  category: 'main',",
  "  desc: 'Saluda',",
  "  usage: 'hola',",
  '  cooldown: 3,',
  '  async run(m, { prefix }) {',
  '    await m.reply(`¡Hola! Usa ${prefix}menu`)',
  '  }',
  '}'
].join('\n')

const rel = (file) => path.relative(process.cwd(), file).split(path.sep).join('/')

const cleanName = (raw = '') =>
  String(raw)
    .split(/\s+/)[0]
    .replace(/^[!/.#]+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')

const importsOf = (source = '') => {
  const found = []
  for (const line of String(source).split('\n')) {
    const match = line.match(/from\s+['"]([^'"]+)['"]/)
    if (match) found.push(match[1])
  }
  return [...new Set(found)]
}

const flagsText = (plugin) => {
  const items = []
  items.push(`👑 Dueño: ${plugin.owner ? 'sí' : 'no'}`)
  items.push(`🛡️ Admin: ${plugin.admin ? 'sí' : 'no'}`)
  items.push(`🤖 Bot admin: ${plugin.botAdmin ? 'sí' : 'no'}`)
  items.push(`👥 Solo grupo: ${plugin.group ? 'sí' : 'no'}`)
  items.push(`🔒 Solo privado: ${plugin.private ? 'sí' : 'no'}`)
  items.push(`🧑‍💼 Mod: ${plugin.mod ? 'sí' : 'no'}`)
  items.push(`⭐ Premium: ${plugin.premium ? 'sí' : 'no'}`)
  items.push(`🙈 Oculto: ${plugin.hidden ? 'sí' : 'no'}`)
  return items.join(' · ')
}

const templateCode = (pluginName, category) =>
  [
    "import config from '../../config.js'",
    "// import { sleep, pickRandom, resolveTargetJid } from '../../lib/functions.js'",
    '',
    'export default {',
    `  name: '${pluginName}',`,
    '  alias: [],',
    `  category: '${category}',`,
    "  desc: 'Describe qué hace este comando',",
    `  usage: '${pluginName} <texto>',`,
    '  cooldown: 3,',
    '  // Permisos opcionales (quita el // para activarlos):',
    '  // owner: true,',
    '  // admin: true,',
    '  // botAdmin: true,',
    '  // group: true,',
    '  // private: true,',
    '  // mod: true,',
    '  // premium: true,',
    '  // hidden: true,',
    '  async run(m, { conn, args, text, prefix, isOwner, isAdmin, metadata, db, sleep }) {',
    '    if (!text) return m.reply(`Uso: *${prefix}' + pluginName + ' <texto>*`)',
    '',
    '    // Aquí va la lógica del comando.',
    '    // m.chat = chat actual · m.sender = quien escribe · m.reply(texto) = responde',
    '    // conn.sendMessage(m.chat, { text }, { quoted: m.raw }) = mensaje avanzado',
    '    return m.reply(`✅ ${config.botName} · ${text}`)',
    '  }',
    '}',
    ''
  ].join('\n')

const guideText = (prefix, total) =>
  [
    `🧩 *CÓMO CREAR UN COMANDO — ${config.botName}*`,
    '',
    'Cada comando es un archivo `.js` dentro de `plugins/<categoría>/`.',
    'Se carga solo al guardarlo (recarga en caliente) y aparece solo en el menú.',
    '',
    '*Formas de usar este comando:*',
    `▸ *${prefix}crearcmd <comando>* — muestra la estructura completa de un comando que ya existe (ej: *${prefix}crearcmd .play*)`,
    `▸ *${prefix}crearcmd <nuevo> [categoría]* — muestra la plantilla lista para copiar (ej: *${prefix}crearcmd .play descargas*)`,
    `▸ *${prefix}crearcmd* — esta guía y la lista de los ${total} comandos que existen`,
    '',
    '*Subir un comando pegado (solo dueño):*',
    `1. Escribe *${prefix}crearcmd* o *${prefix}crearcmd <nombre> [categoría]*.`,
    '2. Pega el código completo del comando en el siguiente mensaje.',
    '3. El bot lo guarda en `plugins/<categoría>/<nombre>.js`, lo recarga y lo sube solo a GitHub.',
    '',
    '*Estructura mínima de un plugin:*',
    '```js',
    SIMPLE_TEMPLATE,
    '```',
    '',
    '*Campos:*',
    '▸ `name` (obligatorio): nombre del comando, sin prefijo.',
    '▸ `run` (obligatorio): función que ejecuta el comando.',
    '▸ `alias`: otros nombres para el mismo comando.',
    `▸ \`category\`: ${CATEGORIES.map((item) => `\`${item.id}\``).join(', ')}.`,
    '▸ `desc`, `usage`, `cooldown`: descripción, uso y espera en segundos.',
    '▸ `owner`, `admin`, `botAdmin`, `group`, `private`, `mod`, `premium`: permisos.',
    '▸ `hidden`: lo oculta del menú.',
    '',
    '*Qué recibe `run(m, contexto)`:*',
    '▸ `m`: mensaje (`m.chat`, `m.sender`, `m.senderNumber`, `m.pushName`, `m.body`, `m.reply()`, `m.send()`, `m.react()`, `m.mentionedJid`, `m.quoted`, `m.download()`, `m.isGroup`).',
    '▸ `contexto`: `conn`, `config`, `db`, `chat`, `user`, `metadata`, `args`, `text`, `prefix`, `command`, `isOwner`, `isAdmin`, `isBotAdmin`, `isGroup`, `sleep`, `formatDuration`.',
    '',
    '*Pasos para crear uno nuevo:*',
    '1. Crea el archivo en `plugins/<categoría>/<nombre>.js`.',
    '2. Copia la plantilla y cambia `name`, `alias`, `category`, `desc`, `usage` y la lógica de `run`.',
    '3. Si necesitas utilidades, importa desde `../../lib/...` (ej: `functions.js`, `youtube.js`, `sticker.js`).',
    '4. Guarda el archivo: se recarga solo. Si no, usa `.plugins reload <comando>`.',
    '5. Prueba en WhatsApp y, si quieres, ejecuta `npm test`.',
    '',
    '*Dónde se registra y qué se modifica:*',
    '▸ No hace falta registrar nada a mano: `lib/plugins.js` escanea `plugins/` al arrancar y con el watcher.',
    '▸ El menú se arma solo desde los plugins cargados (`lib/menu.js`).',
    '▸ El README y la lista de comandos son texto opcional, no afectan al bot.',
    '▸ Comando nuevo = archivo nuevo. Comando existente = editar ese archivo.',
    '',
    `📚 *COMANDOS EXISTENTES (${total})*`,
    ...CATEGORIES.flatMap((category) => {
      const list = getPluginList()
        .filter((plugin) => plugin.category === category.id)
        .sort((a, b) => a.name.localeCompare(b.name))
      if (!list.length) return []
      return [
        '',
        `${category.emoji} *${category.name}* (${list.length})`,
        ...list.map((plugin) => `• ${prefix}${plugin.name} — ${plugin.desc}`)
      ]
    }),
    '',
    '📋 *Toca el botón de abajo para copiar la plantilla.*'
  ].join('\n')

/**
 * Envía el texto de forma fiable. WhatsApp rechaza o ignora los mensajes
 * interactivos (nativeFlow) cuando el texto supera ~1000 caracteres, así que
 * los textos largos van primero como mensaje normal y el botón de copiar va
 * aparte en un mensaje corto.
 */
const sendCopyButton = async (conn, m, copy, label, footer) => {
  const values = [...new Set([String(copy), String(copy).slice(0, COPY_MAX)])]
  for (const value of values) {
    if (!value) continue
    try {
      await conn.sendMessage(
        m.chat,
        {
          text: `📋 ${label}`,
          footer,
          nativeFlow: [{ text: label, copy: value }]
        },
        { quoted: m.raw }
      )
      return true
    } catch {
      /* se intenta con la copia corta */
    }
  }
  return false
}

const sendSingle = async (conn, m, text, { copy, label = '📋 Copiar código' } = {}) => {
  const footer = `${config.botName} · v${config.version}`
  const short = String(text).length <= 1000

  if (copy && short) {
    const values = [...new Set([String(copy), String(copy).slice(0, COPY_MAX)])]
    for (const value of values) {
      if (!value) continue
      try {
        await conn.sendMessage(
          m.chat,
          {
            text,
            footer,
            nativeFlow: [{ text: label, copy: value }]
          },
          { quoted: m.raw }
        )
        return true
      } catch {
        /* se intenta con la copia corta o con texto normal */
      }
    }
  }

  await conn.sendMessage(m.chat, { text }, { quoted: m.raw })
  if (copy) await sendCopyButton(conn, m, copy, label, footer)
  return false
}

export default {
  name: 'crearcmd',
  category: 'sistema',
  desc: 'Explica cómo crear un comando: estructura, archivos y código completo con botón de copiar',
  usage: 'crearcmd <comando|categoría>',
  alias: ['crearcomando', 'nuevocomando', 'plantillacmd', 'comohacercomando', 'getplugin', 'vertplugin'],
  cooldown: 3,
  async run(m, { args, text, prefix, conn }) {
    const p = prefix || config.prefix[0] || '.'
    const all = getPluginList()
    const target = cleanName(args?.[0] || '')
    const askedCategory = String(args?.[1] || '').toLowerCase()
    const category = categoryIds.includes(askedCategory) ? askedCategory : 'main'

    if (!target) {
      openUploadSession(m, {})
      await sendSingle(conn, m, guideText(p, all.length), {
        copy: SIMPLE_TEMPLATE,
        label: '📋 Copiar plantilla'
      })
      return
    }

    const plugin = getPlugin(target)
    if (plugin) {
      openUploadSession(m, { name: plugin.name, category: plugin.category })
      const file = rel(plugin.file)
      const source = await fs.readFile(plugin.file, 'utf8').catch(() => '')
      const imports = importsOf(source).map((spec) => {
        if (!spec.startsWith('.')) return `• \`${spec}\` (paquete npm)`
        const full = path.resolve(path.dirname(plugin.file), spec)
        const exists = fs.existsSync(full)
        return `• \`${spec}\` → \`${rel(full)}\`${exists ? '' : ' (no existe)'}`
      })
      const info = [
        `🧩 *CREAR COMANDO — ${config.botName}*`,
        '',
        `📌 Comando: *${p}${plugin.name}*`,
        `📄 Archivo: \`${file}\``,
        `🗂️ Categoría: \`${plugin.category}\``,
        `🔗 Alias: ${plugin.alias.length ? plugin.alias.join(', ') : 'ninguno'}`,
        `📝 Descripción: ${plugin.desc}`,
        `⚙️ Uso: *${p}${plugin.usage}*`,
        `⏱️ Cooldown: ${plugin.cooldown}s`,
        `🔐 Permisos: ${flagsText(plugin)}`,
        '',
        '*📥 Importaciones y archivos que usa:*',
        ...(imports.length ? imports : ['• Solo usa lo que trae el comando.']),
        '',
        '🔧 *QUÉ DEBES MODIFICAR PARA CREAR EL TUYO*',
        `1. Crea o edita el archivo: \`${file}\`.`,
        `2. \`name: '${plugin.name}'\` — debe ser único (sin prefijo).`,
        `3. \`alias: [${plugin.alias.map((item) => `'${item}'`).join(', ')}]\` — nombres alternos opcionales.`,
        `4. \`category: '${plugin.category}'\` — el menú lo agrupa con los demás de esa categoría.`,
        '5. Ajusta `desc`, `usage` y `cooldown`.',
        '6. Activa permisos si hace falta (`owner`, `admin`, `botAdmin`, `group`, `private`, `mod`, `premium`).',
        '7. Cambia la lógica dentro de `async run(m, ctx) { ... }`.',
        '8. Si usas otras utilidades, importa desde `../../lib/...` como en este archivo.',
        '9. Guarda: el watcher lo recarga solo. Si no, `.plugins reload ' + plugin.name + '`.',
        '',
        '✅ No hay que registrar nada a mano: `lib/plugins.js` lo carga y el menú se actualiza solo.',
        '📋 *Toca el botón de abajo para copiar el código completo.*',
        '📄 *CÓDIGO COMPLETO DEL COMANDO:*',
        '```js',
        source.trimEnd(),
        '```'
      ].join('\n')

      await sendSingle(conn, m, info, { copy: source, label: '📋 Copiar código' })
      return
    }

    const file = `plugins/${category}/${target}.js`
    openUploadSession(m, { name: target, category })
    const template = templateCode(target, category)
    const guide = [
      `🧩 *PLANTILLA PARA CREAR UN COMANDO — ${config.botName}*`,
      '',
      `📌 Comando nuevo: *${p}${target}*`,
      `📄 Archivo a crear: \`${file}\``,
      `🗂️ Categoría: \`${category}\``,
      '',
      '🔧 *QUÉ DEBES MODIFICAR*',
      `1. Crea el archivo \`${file}\` (carpeta \`plugins/${category}/\`).`,
      `2. \`name: '${target}'\` — cámbialo si el nombre real es otro.`,
      '3. `alias`: agrega nombres alternos si quieres (ej: `[\'gt\', \'musica\']`).',
      `4. \`category\`: una de ${CATEGORIES.map((item) => `\`${item.id}\``).join(', ')}.`,
      '5. `desc`, `usage`, `cooldown`: descripción, uso y espera.',
      '6. Descomenta los permisos que necesite (`owner`, `admin`, `botAdmin`, `group`, `private`, `mod`, `premium`).',
      '7. Escribe la lógica dentro de `async run(m, { ... }) { ... }`.',
      '8. Importa utilidades desde `../../lib/...` (ej: `functions.js`, `youtube.js`, `sticker.js`, `image.js`).',
      '9. Guarda: el watcher lo recarga solo. Si no, usa `.plugins reload ' + target + '`.',
      '',
      '✅ No hace falta registrar nada en `lib/plugins.js` ni en el menú: se detecta solo.',
      '📤 *O más fácil:* pega el código completo en el siguiente mensaje y lo guardo en ese archivo, lo recargo y lo subo a GitHub.',
      '🧪 Prueba en el chat y ejecuta `npm test` si quieres revisar que no rompa nada.',
      '',
      '📋 *Toca el botón de abajo para copiar la plantilla.*',
      '📄 *CÓDIGO DE LA PLANTILLA:*',
      '```js',
      template.trimEnd(),
      '```'
    ].join('\n')

    await sendSingle(conn, m, guide, { copy: template, label: '📋 Copiar plantilla' })
  }
}
