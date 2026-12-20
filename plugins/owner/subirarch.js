import config from '../../config.js'
import { safeRelativePath, saveAnyFile } from '../../lib/file-upload.js'

const fileNameOf = (m) => {
  const doc = m.quoted?.message?.documentMessage || m.message?.documentMessage
  const raw = doc?.fileName || m.quoted?.message?.imageMessage?.fileName || ''
  return String(raw).split(/[\\/]/).pop()
}

const extOf = (mtype = '') => {
  if (/image/.test(mtype)) return 'jpg'
  if (/video/.test(mtype)) return 'mp4'
  if (/audio/.test(mtype)) return 'mp3'
  if (/sticker/.test(mtype)) return 'webp'
  return 'bin'
}

const help = (prefix) =>
  [
    `📤 *SUBIR ARCHIVOS — ${config.botName}*`,
    '',
    'Sube archivos al servidor y a GitHub en la carpeta que elijas.',
    '',
    '*Formas de usarlo:*',
    '▸ Responde a un *documento* o *imagen* con:',
    `  *${prefix}subirarch plugins/extras/*`,
    `  *${prefix}subirarch docs/index.html*`,
    '▸ O envía el documento con el comando en el texto:',
    `  *${prefix}subirarch assets/logo.png*`,
    '▸ Para guardar un texto:',
    `  *${prefix}subirarch docs/nota.txt Hola mundo*`,
    '',
    '*Carpetas de plugins:*',
    ...['main', 'extras', 'herramientas', 'juegos', 'economia', 'fun', 'stickers', 'anime', 'descargas', 'group', 'admin', 'owner', 'subbots', 'sistema'].map(
      (item) => `▸ \`plugins/${item}/\``
    ),
    '',
    '📌 Si la ruta termina en `/` se usa el nombre original del archivo.',
    '📌 Si el archivo es un `.js` dentro de `plugins/`, se recarga solo.',
    '📌 También sirve para `assets/`, `media/`, `docs/` o cualquier carpeta nueva.',
    '',
    `_Ejemplo: responde a un HTML con *${prefix}subirarch plugins/extras/*_`
  ].join('\n')

export default {
  name: 'subirarch',
  alias: ['subirarchivo', 'uploadfile', 'subir'],
  category: 'owner',
  owner: true,
  desc: 'Sube archivos (HTML, docs, imágenes, plugins) al servidor y a GitHub',
  usage: 'subirarch <carpeta/archivo> [texto]',
  cooldown: 5,
  async run(m, { conn, args, text, prefix }) {
    const p = prefix || config.prefix[0] || '.'
    const rawText = String(text || '').trim()
    const source = m.quoted?.isMedia ? m.quoted : m.isMedia ? m : null

    if (!rawText) return m.reply(help(p))

    const firstSpace = rawText.search(/\s/)
    const rawPath = (firstSpace === -1 ? rawText : rawText.slice(0, firstSpace)).trim()
    const rest = firstSpace === -1 ? '' : rawText.slice(firstSpace + 1).trim()

    let target = safeRelativePath(rawPath)
    if (!target) {
      return m.reply(
        `❌ Ruta no permitida: \`${rawPath}\`\nUsa una carpeta como \`plugins/extras/\`, \`assets/\` o \`docs/\`.\n\nEscribe *${p}subirarch* para ver la ayuda.`
      )
    }

    let content = null
    let kind = 'texto'

    if (source) {
      const kindOf = String(source.mtype || source.mediaType || m.mtype || '')
      if (!/document|image|video|audio|sticker/.test(kindOf)) {
        return m.reply(`⚠️ Responde a un *documento* o *imagen*.\n\n${help(p)}`)
      }
      await m.reply('⏳ Descargando archivo...')
      content = await source.download()
      kind = 'archivo'
      if (!/\/[^/]+\.[^/]+$/.test(target)) {
        const original = fileNameOf(m) || `${kind}-${Date.now()}.${extOf(kindOf)}`
        if (!target.endsWith('/')) target = `${target}/`
        target = `${target}${original}`.replace(/\/{2,}/g, '/')
      }
    } else if (rest) {
      content = rest
    } else {
      if (!/\/[^/]+\.[^/]+$/.test(target) && !target.endsWith('/')) {
        return m.reply(
          `⚠️ Falta el nombre del archivo.\nEjemplo: *${p}subirarch ${target}/archivo.html* (respondiendo a un documento)\nO escribe un texto: *${p}subirarch docs/nota.txt Hola*`
        )
      }
      return m.reply(
        `⚠️ Responde a un *documento* o *imagen* con *${p}subirarch ${rawPath}*.\nEscribe *${p}subirarch* para ver la ayuda.`
      )
    }

    await m.reply(`⏳ Guardando y subiendo \`${target}\` a GitHub...`)
    const result = await saveAnyFile(target, content)
    if (!result.ok) {
      return m.reply(
        [
          '❌ No pude completar la subida.',
          '',
          `📄 Archivo: \`${result.file || target}\``,
          `⚠️ ${result.detail || 'Error desconocido'}`
        ].join('\n')
      )
    }

    return m.reply(
      [
        '✅ *ARCHIVO SUBIDO*',
        '',
        `📄 Archivo: \`${result.file}\``,
        `🗂️ Tipo: ${kind}`,
        result.reloaded ? '♻️ Plugin recargado en caliente.' : '',
        result.pushed ? `☁️ Subido a GitHub (${result.sha || 'ok'}).` : '⚠️ Guardado en el servidor, pero no se subió a GitHub.',
        '',
        `Gracias por usar ${config.botName} ${config.botEmoji}`
      ]
        .filter(Boolean)
        .join('\n')
    )
  }
}
