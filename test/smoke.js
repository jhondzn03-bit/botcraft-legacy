#!/usr/bin/env node
/**
 * Pruebas de humo de BOTCRAFT LEGACY (sin conectar a WhatsApp).
 * Ejecuta: npm test
 */
import fs from 'fs-extra'
import path from 'path'
import config from '../config.js'
import { db, initDatabase } from '../lib/database.js'
import { loadPlugins, getVisiblePlugins, getCategoriesWithCount, CATEGORIES } from '../lib/plugins.js'
import { buildCategoryMenu, buildMainMenu } from '../lib/menu.js'
import {
  PAIRING_CODE_LENGTH,
  formatPairingCode,
  generatePairingCode,
  isEightDigitCode,
  normalizePairingNumber
} from '../lib/pairing.js'
import {
  LESSONS,
  buildLessonList,
  buildLessonMessage,
  buildLessonMessages,
  getLesson,
  getTodayLesson,
  lessonIndexForDate,
  totalLessons
} from '../lib/clases.js'
import { bannerFile, getBannerBuffer, getBannerPath, removeBanner, saveBanner } from '../lib/banner.js'
import sharp from 'sharp'
import { diceFace, enhanceImage, memeImage, upscaleImage } from '../lib/image.js'
import { checkPermissions, parseCommand } from '../handler.js'
import { mentionText } from '../lib/functions.js'
import { evaluate } from '../plugins/herramientas/calc.js'

let passed = 0
let failed = 0
const failures = []

const check = (name, condition, detail = '') => {
  if (condition) {
    passed += 1
    console.log(`  ✅ ${name}`)
  } else {
    failed += 1
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`)
    console.log(`  ❌ ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

const group = (title) => console.log(`\n▸ ${title}`)

const main = async () => {
  console.log(`\n🧪 Pruebas de ${config.botName} v${config.version}\n${'─'.repeat(52)}`)

  group('Vinculación por Pairing Code')
  check('La constante de longitud es 8', PAIRING_CODE_LENGTH === 8, `valor: ${PAIRING_CODE_LENGTH}`)

  let codesOk = true
  let unique = new Set()
  const generated = []
  for (let index = 0; index < 5000; index += 1) {
    const code = generatePairingCode()
    generated.push(code)
    unique.add(code)
    if (!/^\d{8}$/.test(code) || code.length !== 8) codesOk = false
  }
  check('5000 códigos generados son exactamente 8 dígitos numéricos', codesOk)
  check('Los códigos no son todos iguales', unique.size > 4900, `${unique.size} únicos`)
  check('Un código de 6 dígitos es rechazado', isEightDigitCode('123456') === false)
  check('Un código alfanumérico es rechazado', isEightDigitCode('ABCD1234') === false)
  check('Un código de 9 dígitos es rechazado', isEightDigitCode('123456789') === false)
  check('Un código válido es aceptado', isEightDigitCode(generated[0]) === true)
  check('El formato visual conserva los 8 dígitos', formatPairingCode('12345678').replace('-', '').length === 8)
  check(
    'El número con + y espacios se normaliza',
    normalizePairingNumber('+503 7563-8328') === '50375638328',
    normalizePairingNumber('+503 7563-8328')
  )
  check(
    'El número con prefijo 00 se normaliza',
    normalizePairingNumber('0050375638328') === '50375638328'
  )

  group('Identidad y propietario')
  check('El nombre es BOTCRAFT LEGACY', config.botName === 'BOTCRAFT LEGACY', config.botName)
  check(
    'El propietario 50375638328 está configurado',
    config.owners.some((owner) => owner.number === '50375638328')
  )
  check('El bot tiene prefijos configurados', config.prefix.length > 0)

  group('Parser de comandos')
  const parsed = parseCommand('#menu juegos', ['#', '/'])
  check('Detecta el prefijo y el comando', parsed?.command === 'menu' && parsed?.text === 'juegos')
  check('Devuelve los argumentos', parsed?.args?.[0] === 'juegos')
  check('Sin prefijo no hay comando', parseCommand('menu', ['#']) === null)
  check('Un prefijo solo no produce comando', parseCommand('#', ['#']) === null)
  check('Los comandos son insensibles a mayúsculas', parseCommand('!MENU', ['!'])?.command === 'menu')

  group('Calculadora segura')
  check('Resuelve 2+2', evaluate('2+2') === 4)
  check('Respeta la precedencia', evaluate('2+3*4') === 14)
  check('Resuelve paréntesis', evaluate('(2+3)*4') === 20)
  check('Resuelve funciones', Math.round(evaluate('sqrt(81)')) === 9)
  check('Rechaza texto arbitrario', (() => {
    try {
      evaluate('process.exit()')
      return false
    } catch {
      return true
    }
  })())

  group('Sistema de plugins')
  const loaded = await loadPlugins(path.resolve(config.pluginDir))
  const plugins = getVisiblePlugins()
  check('No hay errores de carga', loaded.errors.length === 0, loaded.errors.join(' | '))
  check('Se cargaron al menos 40 comandos', plugins.length >= 40, `${plugins.length} comandos`)
  check('Todos los plugins tienen función run', plugins.every((plugin) => typeof plugin.run === 'function'))
  check(
    'Todas las categorías son válidas',
    plugins.every((plugin) => CATEGORIES.some((category) => category.id === plugin.category))
  )
  check('No hay nombres duplicados', new Set(plugins.map((plugin) => plugin.name)).size === plugins.length)

  const categories = getCategoriesWithCount()
  const emptyCategories = categories.filter((category) => category.commands.length === 0)
  check(
    'Todas las categorías tienen comandos',
    emptyCategories.length === 0,
    emptyCategories.map((category) => category.id).join(', ')
  )

  const required = [
    'menu',
    'owner',
    'antilink',
    'antispam',
    'welcome',
    'sticker',
    'take',
    'sa',
    'dado',
    'hd',
    'hdfull',
    'upscale',
    'meme',
    'vv',
    'sorteo',
    'todos',
    'setbanner',
    'clase',
    'play',
    'kick',
    'exec',
    'trivia'
  ]
  const missing = required.filter((name) => !plugins.some((plugin) => plugin.name === name))
  check('Existen los comandos esenciales', missing.length === 0, missing.join(', '))

  group('Menús')
  const prefix = '#'
  const total = plugins.length
  const mainMenu = buildMainMenu({ categories, prefix, userName: 'Tester', mode: 'Grupo', total })
  check('El menú principal muestra el nombre del bot', mainMenu.includes(config.botName))
  check(
    'El menú principal muestra todas las categorías',
    categories.every((category) => mainMenu.toLowerCase().includes(category.name.toLowerCase()))
  )
  check('El menú principal muestra el total de comandos', mainMenu.includes(String(total)))
  check(
    'El menú principal incluye comandos de todas las categorías',
    categories.every((category) =>
      category.commands.every((plugin) => mainMenu.includes(`${prefix}${plugin.name}`))
    )
  )

  let categoriesOk = true
  for (const category of categories) {
    const menu = buildCategoryMenu({ category, prefix })
    if (!menu.includes(config.botName)) categoriesOk = false
    for (const plugin of category.commands) {
      if (!menu.includes(plugin.name)) categoriesOk = false
    }
  }
  check('Todos los menús de categoría incluyen el bot y sus comandos', categoriesOk)

  group('Banner del menú')
  await initDatabase()
  check('El menú incluye la guía de la academia', mainMenu.includes(`${prefix}clase`))
  check('El menú incluye setbanner', mainMenu.includes(`${prefix}setbanner`))

  // Las pruebas usan un archivo aparte para no borrar el banner real del bot.
  const bannerOriginal = getBannerPath()
  const bannerPrueba = path.join('tmp', 'banner-test.jpg')
  await removeBanner(bannerPrueba)
  if (bannerOriginal) {
    check('Un banner existente se recupera aunque la base lo pierda', getBannerPath() !== null)
  } else {
    check('Sin banner configurado devuelve null', (await getBannerBuffer()) === null)
  }
  const fakeImage = await sharp({
    create: { width: 800, height: 400, channels: 3, background: { r: 20, g: 120, b: 200 } }
  })
    .png()
    .toBuffer()
  await saveBanner(fakeImage, bannerPrueba)
  check('El banner se guarda en disco', await fs.pathExists(bannerPrueba))
  check('La ruta del banner queda registrada', getBannerPath() === bannerPrueba, String(getBannerPath()))
  const savedBanner = await getBannerBuffer()
  check('El banner se puede leer como buffer', Buffer.isBuffer(savedBanner) && savedBanner.length > 100)
  const guardadoEnDisco = JSON.parse(await fs.readFile(path.join('data', 'database.json'), 'utf8'))
  check('El banner sobrevive al reinicio del bot', guardadoEnDisco.settings.banner === bannerPrueba)
  await removeBanner(bannerPrueba)
  check('El banner se puede borrar', (await fs.pathExists(bannerPrueba)) === false)
  if (bannerOriginal && (await fs.pathExists(bannerOriginal))) {
    await saveBanner(await fs.readFile(bannerOriginal), bannerOriginal)
  }

  group('BOTCRAFT Academy')
  check('Hay al menos 10 clases', totalLessons >= 10, `${totalLessons} clases`)
  check('Todas las clases tienen título y tarea', LESSONS.every((lesson) => lesson.title && lesson.task))
  const todayLesson = getTodayLesson()
  check('La clase de hoy es válida', Boolean(todayLesson.lesson?.title))
  check(
    'La misma fecha devuelve la misma clase',
    lessonIndexForDate(new Date('2026-12-07T10:00:00Z')) === lessonIndexForDate(new Date('2026-12-07T20:00:00Z'))
  )
  check(
    'El día siguiente avanza de clase',
    lessonIndexForDate(new Date('2026-12-08T10:00:00Z')) === (lessonIndexForDate(new Date('2026-12-07T10:00:00Z')) + 1) % totalLessons
  )
  check('La clase 1 existe', Boolean(getLesson(1)?.lesson))
  check('Una clase fuera de rango no existe', getLesson(999) === null)
  const lessonText = buildLessonMessage({ index: getLesson(2) })
  check('La clase muestra el nombre de la academia', lessonText.includes('BOTCRAFT ACADEMY'))
  check('La clase muestra la tarea', lessonText.includes('TAREA'))
  const lessonList = buildLessonList()
  check(
    'El temario lista todas las clases',
    LESSONS.every((lesson) => lessonList.includes(lesson.title)),
    'faltan títulos'
  )
  check('Hay 16 clases especializadas', totalLessons === 16, `${totalLessons} clases`)
  check(
    'Cada clase trae contexto, pasos y errores',
    LESSONS.every(
      (lesson) =>
        lesson.goal &&
        lesson.tag &&
        lesson.level &&
        lesson.duration &&
        lesson.steps?.length >= 3 &&
        lesson.tips?.length >= 3 &&
        lesson.errors?.length >= 1 &&
        lesson.verify?.length >= 1
    )
  )
  const longLesson = buildLessonMessage({ index: getLesson(3) })
  check('Las clases son largas (más de 2500 caracteres)', longLesson.length > 2500, `${longLesson.length} caracteres`)
  const lessonParts = buildLessonMessages({ index: getLesson(3) })
  check('La clase se envía en partes manejables', lessonParts.every((part) => part.length <= 4000))
  const videoFile = (number) => path.join('media', 'clases', `clase-${String(number).padStart(2, '0')}.mp4`)
  check('Cada clase tiene su video tutorial', LESSONS.every((lesson) => fs.existsSync(videoFile(lesson.number))))
  check(
    'Los videos tutoriales son válidos',
    LESSONS.every((lesson) => fs.statSync(videoFile(lesson.number)).size > 50000)
  )

  group('Sorteos')
  const salida = []
  const menciones = []
  const fakeMsg = (sender, text) => ({
    chat: '120363000000000000@g.us',
    isGroup: true,
    sender,
    senderNumber: sender.split('@')[0],
    pushName: sender.split('@')[0],
    raw: {},
    reply: async (body) => salida.push(String(body))
  })
  const metadata = {
    subject: 'Grupo de prueba',
    participants: [
      { id: '50311111111@s.whatsapp.net', name: 'Ana' },
      { id: '50322222222@s.whatsapp.net', name: 'Luis' },
      { id: '50333333333@s.whatsapp.net', name: 'Eva' }
    ]
  }
  const sorteoPlugin = (await import('../plugins/fun/sorteo.js')).default

  // Sorteo instantáneo: elige un miembro al azar, sin inscripción.
  let sorteoTexto = ''
  let sorteoMenciones = []
  const sorteoConn = {
    user: { id: '50399999999@s.whatsapp.net' },
    sendMessage: async (_chat, content, options = {}) => {
      sorteoTexto = content.text
      sorteoMenciones = content.mentions || options.mentions || []
    }
  }
  await sorteoPlugin.run(fakeMsg('50311111111@s.whatsapp.net', ''), {
    conn: sorteoConn,
    metadata,
    args: ['list'],
    text: 'list'
  })
  const ganadorSorteo = sorteoMenciones[0]
  check(
    'El sorteo menciona a un miembro del grupo',
    Boolean(ganadorSorteo) && metadata.participants.some((p) => p.id === ganadorSorteo)
  )
  check(
    'El sorteo felicita al ganador por su nombre',
    sorteoTexto.includes(metadata.participants.find((p) => p.id === ganadorSorteo).name) && /ganador/i.test(sorteoTexto)
  )
  check('El sorteo no se elige al propio bot', ganadorSorteo !== sorteoConn.user.id)

  const tagPlugin = (await import('../plugins/group/tagall.js')).default
  let tagTexto = ''
  let tagMenciones = []
  await tagPlugin.run(fakeMsg('50311111111@s.whatsapp.net', 'Hola a todos'), {
    text: 'Hola a todos',
    metadata,
    conn: {
      sendMessage: async (_chat, content, options = {}) => {
        tagTexto = content.text
        tagMenciones = content.mentions || options.mentions || []
      }
    }
  })
  check('El comando todos menciona a todos los integrantes', tagMenciones.length === metadata.participants.length)
  check(
    'El comando todos lista a cada integrante por su nombre',
    metadata.participants.every((p) => tagTexto.includes(p.name))
  )
  check(
    'Las menciones muestran el nombre y nunca el JID o LID',
    mentionText('50322222222@s.whatsapp.net', metadata) === '@Luis' &&
      mentionText('999999999999999@lid', metadata) === '@999999999999999' &&
      !mentionText('50322222222@s.whatsapp.net', metadata).includes('@s.whatsapp.net')
  )
  check('El comando todos incluye el mensaje', tagTexto.includes('Hola a todos'))
  check('El comando todos es solo para admins', tagPlugin.admin === true && tagPlugin.group === true)

  group('Sticker con audio')
  const { encodeSoundStickerMessage } = await import('../lib/audio-sticker.js')
  const soundPayload = encodeSoundStickerMessage({
    stickerMessage: {
      url: 'https://mmg.whatsapp.net/o1/v/sticker',
      mimetype: 'image/webp',
      fileSha256: Buffer.from('sha-sticker'),
      fileEncSha256: Buffer.from('enc-sticker'),
      mediaKey: Buffer.from('key-sticker'),
      fileLength: 1200,
      isAnimated: true
    },
    audioMessage: {
      url: 'https://mmg.whatsapp.net/o1/v/audio',
      mimetype: 'audio/ogg; codecs=opus',
      fileSha256: Buffer.from('sha-audio'),
      fileEncSha256: Buffer.from('enc-audio'),
      mediaKey: Buffer.from('key-audio'),
      fileLength: 500,
      seconds: 5,
      ptt: false
    }
  })
  check('El sticker con audio usa el campo 134', soundPayload[0] === 0xb2 && soundPayload[1] === 0x08, soundPayload.subarray(0, 2).toString('hex'))
  check('El sticker con audio incluye el audio Opus', soundPayload.includes(Buffer.from('audio/ogg; codecs=opus')))
  check('El sticker con audio incluye el WebP animado', soundPayload.includes(Buffer.from('image/webp')))
  const soundProto = (await import('yo-soy-yo-baileys')).proto
  check(
    'El parche del proto no rompe los mensajes normales',
    soundProto.Message.decode(soundProto.Message.encode({ conversation: 'hola' }).finish()).conversation === 'hola'
  )

  group('Imágenes HD')
  const tinyImage = await sharp({
    create: { width: 120, height: 80, channels: 3, background: { r: 200, g: 60, b: 30 } }
  })
    .png()
    .toBuffer()
  const doubled = await enhanceImage(tinyImage, { scale: 2 })
  const doubledMeta = await sharp(doubled).metadata()
  check('HD duplica la resolución', doubledMeta.width === 240 && doubledMeta.height === 160, `${doubledMeta.width}x${doubledMeta.height}`)
  const quad = await upscaleImage(tinyImage, 4)
  const quadMeta = await sharp(quad).metadata()
  check('Upscale 4× multiplica por cuatro', quadMeta.width === 480, String(quadMeta.width))
  const memed = await memeImage(tinyImage, { top: 'arriba', bottom: 'abajo' })
  const memedMeta = await sharp(memed).metadata()
  check('El meme conserva el tamaño', memedMeta.width === 120 && memedMeta.height === 80)
  const face = await diceFace(5)
  const faceMeta = await sharp(face).metadata()
  check('La cara del dado es un PNG de 512 px', faceMeta.format === 'png' && faceMeta.width === 512)

  group('Ver una vez')
  const baileys = await import('yo-soy-yo-baileys')
  check('Baileys exporta forwardViewOnceMessage', typeof baileys.forwardViewOnceMessage === 'function')
  check('Baileys exporta isViewOnceMessage', typeof baileys.isViewOnceMessage === 'function')
  check(
    'isViewOnceMessage detecta el sobre de ver una vez',
    baileys.isViewOnceMessage({ viewOnceMessageV2: { message: {} } }) === true &&
      baileys.isViewOnceMessage({ imageMessage: {} }) === false
  )
  check(
    'getViewOnceContent reconoce una imagen',
    baileys.getViewOnceContent({ imageMessage: { mimetype: 'image/jpeg' } })?.type === 'image'
  )

  group('Permisos')
  const fakeMessage = { isGroup: true, sender: '123@s.whatsapp.net', chat: '1@g.us' }
  const userContext = { isOwner: false, isMod: false, isPremium: false, isAdmin: false, isBotAdmin: false }
  check(
    'Un usuario normal no puede usar comandos de owner',
    checkPermissions({ owner: true }, { m: fakeMessage, context: userContext }) !== null
  )
  check(
    'Un usuario normal no puede usar comandos de admin',
    checkPermissions({ admin: true }, { m: fakeMessage, context: userContext }) !== null
  )
  check(
    'Un comando de grupo falla en privado',
    checkPermissions({ group: true }, { m: { ...fakeMessage, isGroup: false }, context: userContext }) !== null
  )
  check(
    'Un comando de admin pasa si el usuario es admin',
    checkPermissions({ admin: true }, { m: fakeMessage, context: { ...userContext, isAdmin: true } }) === null
  )
  check(
    'Un comando requiere bot admin si el bot no lo es',
    checkPermissions({ botAdmin: true }, { m: fakeMessage, context: userContext }) !== null
  )
  check('Un comando público se permite siempre', checkPermissions({}, { m: fakeMessage, context: userContext }) === null)

  group('Base de datos')
  await initDatabase()
  check('Se cargó la base de datos', Boolean(db.data))
  check('Tiene las secciones base', Boolean(db.data.users && db.data.chats && db.data.settings && db.data.stats))
  const chat = db.chat('prueba@g.us')
  check('El chat nuevo tiene antilink apagado', chat.antilink === false)
  check('El chat nuevo tiene lista de desactivados', Array.isArray(chat.disabled))
  const testJid = `prueba${Date.now()}@s.whatsapp.net`
  const testNumber = testJid.split('@')[0]
  const user = db.user(testJid)
  check('El usuario nuevo se crea con XP 0', user.xp === 0)
  db.data.users[testNumber].xp = 7
  await db.write()
  const again = await fs.readJSON(path.join(config.dataDir, 'database.json'))
  check('El guardado persiste los cambios', again.users[testNumber]?.xp === 7)
  delete db.data.users[testNumber]
  delete db.data.chats['prueba@g.us']
  await db.write()

  console.log(`\n${'─'.repeat(52)}`)
  console.log(`✅ Correctas: ${passed}`)
  console.log(`❌ Fallidas : ${failed}`)
  if (failures.length) {
    console.log('\nFallos:')
    for (const failure of failures) console.log(` • ${failure}`)
  }
  console.log('')
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error('\n💥 La prueba falló inesperadamente:', error)
  process.exit(1)
})
