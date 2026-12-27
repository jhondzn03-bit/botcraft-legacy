#!/usr/bin/env node
/**
 * Pruebas de humo de BOTCRAFT LEGACY (sin conectar a WhatsApp).
 * Ejecuta: npm test
 */
import fs from 'fs-extra'
import path from 'path'
import config from '../config.js'
import { db, initDatabase } from '../lib/database.js'
import { loadPlugins, getPlugin, getVisiblePlugins, getCategoriesWithCount, CATEGORIES } from '../lib/plugins.js'
import {
  buildCatalog,
  buildCategoryMenu,
  buildCategoryPage,
  buildMainMenu,
  buildOwnerPage,
  findCategory,
  splitMessage
} from '../lib/menu.js'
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
import {
  bar,
  canGrade,
  listStudents,
  markSeen,
  progressOf,
  setCompliance
} from '../lib/academy.js'
import { bannerFile, defaultBannerFile, getBannerBuffer, getBannerPath, removeBanner, saveBanner } from '../lib/banner.js'
import {
  DESCRIPTION_LIMIT,
  DESCRIPTION_PRESETS,
  buildCommunityDescription,
  buildStudentsDescription
} from '../lib/community.js'
import sharp from 'sharp'
import { diceFace, enhanceImage, memeImage, upscaleImage } from '../lib/image.js'
import activity from '../lib/activity.js'
import { applyBrand, brandDefaults, brandInfo, resetBrand, saveBrand } from '../lib/brand.js'
import { checkCooldown, checkPermissions, groupText, handleGroupParticipants, markAutoRead, parseButtonCommand, parseCommand } from '../handler.js'
import { evaluateHealth } from '../lib/watchdog.js'
import { mentionText, phoneFromJid, targetNumber } from '../lib/functions.js'
import { archiveAllGroups, forgetGroup, isBotParticipant, readAllChats } from '../lib/chat-tools.js'
import {
  broadcast,
  createSpamGroupNow,
  forgetSpamGroup,
  joinCommunitySpamGroups,
  leaveScrimGroups,
  matchesJoinWords,
  scanInviteLinks,
  spamBotRun
} from '../lib/spam.js'
import { ACTIONS, buildActionMessage, findAction } from '../lib/actions.js'
import { findFeature } from '../lib/features.js'
import * as groupStickers from '../lib/group-stickers.js'
import { blockedLinkRule, linkGuardRule, resetLinkGuardCache } from '../lib/link-guard.js'
import { listKickedGroups, removeKickedGroup } from '../lib/kicked-groups.js'
import { evaluate } from '../plugins/herramientas/calc.js'
import {
  analyzeScreenshot,
  answerQuestion,
  buildFacts,
  buildKnowledgeBase,
  buildSystemPrompt,
  cooldownLeft,
  detectClass,
  detectPlatform,
  diagnosticQuestion,
  lessonAnswer,
  iaStatus,
  isChatter,
  isCourseTalk,
  isIaOn,
  localAnswer,
  needsDetails,
  normalize,
  rankLessons,
  setIa,
  shouldAnswer,
  tokenize
} from '../lib/ia.js'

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
  check('El nombre es CUERVO STORE', config.botName === 'CUERVO STORE', config.botName)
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
    'menucat',
    'todos',
    'setbanner',
    'uptime',
    'autoread',
    'setnamebot',
    'setspamname',
    'setemojibot',
    'ajustesbot',
    'crearcmd',
    'abrazar',
    'besar',
    'on',
    'off',
    'revelar',
    'removebg',
    'creargmail',
    'reloadsubbots',
    'chiste',
    'cat',
    'dog',
    'admins',
    'n',
    'clase',
    'play',
    'kick',
    'exec',
    'trivia',
    'shop'
  ]
  const missing = required.filter((name) => !plugins.some((plugin) => plugin.name === name))
  check('Existen los comandos esenciales', missing.length === 0, missing.join(', '))

  group('Menús')
  const prefix = '#'
  const total = plugins.length
  const mainMenu = buildMainMenu({ categories, prefix, userName: 'Tester', mode: 'Grupo', total })
  check('El menú principal muestra el nombre del bot', mainMenu.includes(config.botName))
  const mainMenuPlain = mainMenu.replace(/[\u{1D5D4}-\u{1D5ED}]/gu, (ch) =>
    String.fromCharCode(ch.codePointAt(0) - 0x1d5d4 + 97)
  )
  check(
    'El menú principal muestra todas las categorías',
    categories.every((category) => mainMenuPlain.toLowerCase().includes(category.name.toLowerCase()))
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
  check('El banner por defecto de Cuervo Géminis viene incluido', await fs.pathExists(defaultBannerFile))
  check('El banner no lleva enlace a GitHub', !config.menu.bannerUrl || !/github/i.test(config.menu.bannerUrl))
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
  db.data.settings.bannerCustom = false
  check('Un banner viejo sin marca se cambia por el de Cuervo Géminis', getBannerPath() === defaultBannerFile)
  db.data.settings.bannerCustom = true
  await removeBanner(bannerPrueba)
  check('El banner se puede borrar', (await fs.pathExists(bannerPrueba)) === false)
  if (bannerOriginal && bannerOriginal !== defaultBannerFile && (await fs.pathExists(bannerOriginal))) {
    await saveBanner(await fs.readFile(bannerOriginal), bannerOriginal)
  }

  group('Personalización rápida del bot')
  const defaults = brandDefaults()
  check('El emoji del bot viene configurado', config.botEmoji === defaults.botEmoji && Boolean(config.botEmoji))
  check('El nombre de spam viene configurado', config.spamName === '𝐂𝐔𝐄𝐑_V𝑂 STORE 𝐒𝐏𝐀𝐌 🐦‍⬛')
  await saveBrand({ botName: 'MI BOT TEST', botEmoji: '🤖', spamName: 'SPAM TEST' })
  check('setnamebot cambia el nombre del bot', config.botName === 'MI BOT TEST')
  check('setemojibot cambia el emoji del bot', config.botEmoji === '🤖' && config.headerEmoji === '🤖')
  check('setspamname cambia el nombre de spam', config.spamName === 'SPAM TEST')
  const brandMenu = buildCatalog({ categories, prefix: '.', userName: 'Tester' })
  check('El menú usa el nombre y emoji nuevos', brandMenu.includes('MI BOT TEST') && brandMenu.includes('🤖'))
  const persisted = JSON.parse(await fs.readFile(path.join('data', 'database.json'), 'utf8'))
  check('La personalización se guarda en la base de datos', persisted.settings.brand?.botName === 'MI BOT TEST')
  await resetBrand('botName')
  await resetBrand('botEmoji')
  await resetBrand('spamName')
  check(
    'reset vuelve a los valores originales',
    brandInfo().botName === defaults.botName &&
      config.botEmoji === defaults.botEmoji &&
      config.spamName === defaults.spamName
  )

  group('Autoread')
  db.data.settings.autoread = false
  let leidos = []
  const fakeConn = { readMessages: async (keys) => { leidos.push(...keys) } }
  const incoming = { key: { remoteJid: '120363000000000000@g.us', id: 'ABC', fromMe: false }, message: { conversation: 'hola' } }
  check('Con autoread apagado no marca mensajes', (await markAutoRead(fakeConn, incoming)) === false && leidos.length === 0)
  db.data.settings.autoread = true
  check('Con autoread encendido marca el mensaje como leído', (await markAutoRead(fakeConn, incoming)) === true && leidos.length === 1)
  check('No marca los mensajes propios', (await markAutoRead(fakeConn, { ...incoming, key: { ...incoming.key, fromMe: true } })) === false)
  check('No marca estados', (await markAutoRead(fakeConn, { ...incoming, key: { ...incoming.key, remoteJid: 'status@broadcast' } })) === false)
  const autoreadPlugin = (await import('../plugins/owner/autoread.js')).default
  let autoreadResp = ''
  await autoreadPlugin.run({ reply: async (body) => { autoreadResp += String(body) } }, { args: ['off'], text: 'off', db })
  check('El comando .autoread off apaga la lectura', db.data.settings.autoread === false && autoreadResp.includes('desactivado'))
  await autoreadPlugin.run({ reply: async (body) => { autoreadResp += String(body) } }, { args: ['on'], text: 'on', db })
  check('El comando .autoread on enciende la lectura', db.data.settings.autoread === true && autoreadResp.includes('activado'))
  db.data.settings.autoread = false
  await db.write()

  group('Archivar grupos y leer todo')
  const modCalls = []
  const bulkConn = {
    groupFetchAllParticipating: async () => ({
      '120363000000000001@g.us': { subject: 'Uno' },
      '120363000000000002@g.us': { subject: 'Dos' }
    }),
    chatModify: async (mod, jid) => { modCalls.push({ mod, jid }) }
  }
  const archived = await archiveAllGroups(bulkConn)
  check(
    'archivargrupos archiva todos los grupos',
    archived.total === 2 && archived.done === 2 && archived.failed === 0 &&
      modCalls.filter((call) => call.mod.archive === true).length === 2
  )
  modCalls.length = 0
  const bulkDb = { data: { chats: { '50311111111@s.whatsapp.net': {}, '120363000000000001@g.us': {} } } }
  const read = await readAllChats(bulkConn, bulkDb)
  check(
    'leertodo marca grupos y privados como leídos',
    read.total === 3 && read.done === 3 && read.failed === 0 &&
      modCalls.filter((call) => call.mod.markRead === true).length === 3 &&
      modCalls.some((call) => call.jid === '50311111111@s.whatsapp.net')
  )
  const unreadArchived = await archiveAllGroups({ groupFetchAllParticipating: bulkConn.groupFetchAllParticipating })
  check('Sin chatModify los chats cuentan como fallidos', unreadArchived.failed === 2 && unreadArchived.done === 0)

  group('Bot sacado de un grupo')
  const kickedCalls = []
  const kickedJid = '120363000000000009@g.us'
  const kickedConn = {
    user: { id: '50369999999:5@s.whatsapp.net' },
    chats: { [kickedJid]: { id: kickedJid } },
    chatModify: async (mod, jid) => { kickedCalls.push({ mod, jid }) }
  }
  check('Reconoce al bot por su id', isBotParticipant(kickedConn, '50369999999@s.whatsapp.net') === true)
  check('Reconoce al bot por subbot', isBotParticipant({ __subbot: '50369999999' }, { phoneNumber: '50369999999@s.whatsapp.net', id: '123@lid' }) === true)
  check('No confunde a otro participante con el bot', isBotParticipant(kickedConn, '50311111111@s.whatsapp.net') === false)
  db.chat(kickedJid)
  await handleGroupParticipants(kickedConn, {
    id: kickedJid,
    participants: ['50369999999@s.whatsapp.net'],
    action: 'remove',
    subject: 'Grupo de Prueba'
  })
  check(
    'Sacar al bot archiva, limpia y quita el grupo de las listas',
    kickedCalls.some((call) => call.mod.archive === true) &&
      kickedCalls.some((call) => call.mod.clear === true) &&
      !kickedConn.chats[kickedJid] &&
      !db.data.chats[kickedJid]
  )
  const kickedList = await listKickedGroups()
  check(
    'El grupo expulsado se guarda en el historial con su nombre y bot',
    kickedList.some((item) => item.jid === kickedJid && item.subject === 'Grupo de Prueba' && item.bot === '50369999999')
  )
  const kicklistPlugin = (await import('../plugins/owner/kicklist.js')).default
  let kicklistReply = ''
  await kicklistPlugin.run({ reply: async (body) => { kicklistReply += String(body) } }, { args: [], prefix: '.' })
  check(
    'El comando .kicklist muestra el grupo expulsado',
    kicklistPlugin.owner === true && kicklistPlugin.alias.includes('kicklits') &&
      kicklistReply.includes('Grupo de Prueba') && kicklistReply.includes(kickedJid)
  )
  await removeKickedGroup(kickedJid)
  kickedCalls.length = 0
  await handleGroupParticipants(kickedConn, {
    id: kickedJid,
    participants: ['50311111111@s.whatsapp.net'],
    action: 'remove'
  })
  check('Si sacan a otro, el bot no limpia el grupo', kickedCalls.length === 0)
  delete db.data.chats[kickedJid]
  check('forgetGroup ignora jids que no son grupos', (await forgetGroup(kickedConn, '50311111111@s.whatsapp.net', db)).archived === false)
  check('forgetSpamGroup no falla con un grupo que no está en la lista', forgetSpamGroup(kickedJid) === false)

  group('Modo self/public, sin cooldowns y auto-unir solo en subbots')
  const modePlugin = (await import('../plugins/owner/mode.js')).default
  let modeResp = ''
  const modeMsg = { reply: async (body) => { modeResp += String(body) } }
  await modePlugin.run(modeMsg, { args: ['self'], text: 'self', prefix: '.', db })
  check('El comando .mode self activa el modo self', db.data.settings.mode === 'self' && modeResp.includes('Modo self'))
  modeResp = ''
  await modePlugin.run(modeMsg, { args: [], text: '', prefix: '.', db })
  check('El comando .mode muestra el estado actual', modeResp.includes('self'))
  modeResp = ''
  await modePlugin.run(modeMsg, { args: ['public'], text: 'public', prefix: '.', db })
  check('El comando .mode public vuelve al modo público', db.data.settings.mode === 'public' && modeResp.includes('Modo público'))
  modeResp = ''
  await modePlugin.run(modeMsg, { args: ['xyz'], text: 'xyz', prefix: '.', db })
  check('El comando .mode rechaza opciones inválidas', db.data.settings.mode === 'public' && modeResp.includes('inválida'))
  check('Los comandos no tienen cooldown', checkCooldown('x:menu', 30) === 0 && checkCooldown('x:menu', 30) === 0)
  let inviteCalls = 0
  const mainConn = {
    groupGetInviteInfo: async () => { inviteCalls += 1; return { subject: 'SPAM VV2', id: '123@g.us' } },
    groupAcceptInvite: async () => { inviteCalls += 1; return '123@g.us' }
  }
  const mainCode = `T${Date.now()}XYZ`
  const joinedByMain = await scanInviteLinks(mainConn, { body: `https://chat.whatsapp.com/${mainCode}` })
  check('El bot principal también se une solo a grupos por enlaces', joinedByMain === 1 && inviteCalls === 2)
  check(
    'No se une a grupos RECLU ni RECLUTAMIENTO',
    matchesJoinWords('RECLUTAMIENTO FREE') === false &&
      matchesJoinWords('RECLU VS') === false &&
      matchesJoinWords('spam reclu123') === false
  )
  check(
    'No se une a grupos STORE, VENTAS ni PRUEBAS',
    matchesJoinWords('TIENDA STORE') === false &&
      matchesJoinWords('GRUPO VENTAS') === false &&
      matchesJoinWords('GRUPO DE PRUEBAS') === false &&
      matchesJoinWords('PRUEBA SPAM') === false
  )
  check(
    'Sí se une a grupos SPAM y VV2',
    matchesJoinWords('SPAM VV2') === true &&
      matchesJoinWords('GRUPO VV2') === true &&
      matchesJoinWords('SPAM FULL') === true
  )
  check(
    'No se une a grupos que dicen Comunidad ...',
    matchesJoinWords('Comunidad de programación') === false &&
      matchesJoinWords('Comunidad SPAM') === false &&
      matchesJoinWords('COMU VV2') === false
  )
  check(
    'No se une a grupos que dicen SCRIMS',
    matchesJoinWords('SCRIMS FREE') === false && matchesJoinWords('SPAM SCRIMS') === false
  )
  const scrimLeft = []
  const scrimSub = '99999999996'
  const scrimSock = {
    __subbot: scrimSub,
    user: { id: `${scrimSub}@s.whatsapp.net` },
    groupFetchAllParticipating: async () => ({
      '120363000000000501@g.us': { subject: 'SCRIMS FREE 🔥', participants: [] },
      '120363000000000502@g.us': { subject: 'GRUPO VV2', participants: [] },
      '120363000000000503@g.us': { subject: 'scrims rank', participants: [] }
    }),
    groupLeave: async (jid) => {
      scrimLeft.push(jid)
    }
  }
  const scrimResult = await leaveScrimGroups(scrimSock, { force: true })
  check(
    'El subbot sale solo de los grupos SCRIMS y no de los demás',
    scrimResult.left === 2 &&
      scrimLeft.includes('120363000000000501@g.us') &&
      scrimLeft.includes('120363000000000503@g.us') &&
      !scrimLeft.includes('120363000000000502@g.us')
  )
  const mainScrimLeft = []
  const mainScrimResult = await leaveScrimGroups(
    {
      user: { id: '50369999999@s.whatsapp.net' },
      groupFetchAllParticipating: async () => ({
        '120363000000000501@g.us': { subject: 'SCRIMS FREE', participants: [] }
      }),
      groupLeave: async (jid) => {
        mainScrimLeft.push(jid)
      }
    },
    { force: true }
  )
  check(
    'El bot principal no sale de grupos SCRIMS por su cuenta',
    mainScrimResult.left === 0 && mainScrimLeft.length === 0
  )
  await fs.remove(path.join(config.dataDir, 'spam', 'subbots', scrimSub))
  const communityJoined = []
  const communitySub = '99999999993'
  const communitySock = {
    __subbot: communitySub,
    user: { id: `${communitySub}@s.whatsapp.net` },
    groupFetchAllParticipating: async () => ({}),
    communityFetchAllParticipating: async () => ({
      '120363000000000100@g.us': { id: '120363000000000100@g.us', subject: 'Mi Comunidad' }
    }),
    communityFetchLinkedGroups: async () => ({
      linkedGroups: [
        { id: '120363000000000101@g.us', subject: 'SPAM VV2', size: 25 },
        { id: '120363000000000102@g.us', subject: 'Comunidad de programación', size: 30 },
        { id: '120363000000000103@g.us', subject: 'RECLU VS', size: 30 }
      ]
    }),
    communityJoinGroup: async (parent, child, kind) => {
      communityJoined.push({ parent, child, kind })
      return { jid: child, outcome: 'joined' }
    }
  }
  const communityResult = await joinCommunitySpamGroups(communitySock, { force: true })
  check(
    'Se une solo al grupo spam de la comunidad y no a Comunidad ni RECLU',
    communityResult.joined === 1 &&
      communityJoined.length === 1 &&
      communityJoined[0].child === '120363000000000101@g.us' &&
      communityJoined[0].parent === '120363000000000100@g.us'
  )
  await fs.remove(path.join(config.dataDir, 'spam', 'subbots', communitySub))
  const factoryCreated = []
  const factoryAdds = []
  const factorySub = '99999999994'
  const factorySock = {
    __subbot: factorySub,
    user: { id: `${factorySub}@s.whatsapp.net` },
    groupFetchAllParticipating: async () => ({
      '120363000000000201@g.us': {
        subject: 'GRUPO PRUEBA',
        participants: [
          { id: '50311111111@s.whatsapp.net' },
          { id: '50322222222@s.whatsapp.net' },
          { id: '50375638328@s.whatsapp.net' },
          { id: `${factorySub}@s.whatsapp.net` }
        ]
      }
    }),
    groupCreate: async (subject, participants) => {
      factoryCreated.push({ subject, participants })
      return { id: '120363000000000301@g.us' }
    },
    groupMetadata: async () => ({
      id: '120363000000000301@g.us',
      subject: 'SPAM VV2',
      participants: [{ id: `${factorySub}@s.whatsapp.net` }]
    }),
    groupParticipantsUpdate: async (jid, jids, action) => {
      factoryAdds.push({ jid, jids, action })
      return jids.map((item) => ({ jid: item, status: '200' }))
    }
  }
  const factoryResult = await createSpamGroupNow(factorySock)
  const addedNumbers = factoryAdds.flatMap((call) => call.jids)
  check(
    'El bot crea un grupo spam y lo llena con miembros de sus grupos (sin dueño ni bot)',
    factoryResult.ok === true &&
      factoryCreated.length === 1 &&
      factoryCreated[0].subject.startsWith('SPAM VV2') &&
      addedNumbers.includes('50311111111@s.whatsapp.net') &&
      addedNumbers.includes('50322222222@s.whatsapp.net') &&
      !addedNumbers.includes('50375638328@s.whatsapp.net') &&
      !addedNumbers.includes(`${factorySub}@s.whatsapp.net`) &&
      factoryResult.filled.added === 2 &&
      factoryResult.group.added === 2
  )
  await fs.remove(path.join(config.dataDir, 'spam', 'subbots', factorySub))
  // Grupo lleno (100 miembros): no se llena más y la programación se cancela.
  const fullSub = '99999999995'
  const fullFactoryAdds = []
  const fullFactorySock = {
    __subbot: fullSub,
    user: { id: `${fullSub}@s.whatsapp.net` },
    groupFetchAllParticipating: async () => ({}),
    groupCreate: async () => ({ id: '120363000000000302@g.us' }),
    groupMetadata: async () => ({
      id: '120363000000000302@g.us',
      subject: 'AKATSUKI SPAM',
      participants: Array.from({ length: 100 }, (_, i) => ({ id: `5031100${String(i).padStart(4, '0')}@s.whatsapp.net` }))
    }),
    groupParticipantsUpdate: async (jid, jids, action) => {
      fullFactoryAdds.push({ jid, jids, action })
      return []
    }
  }
  const fullFactoryResult = await createSpamGroupNow(fullFactorySock)
  check(
    'La fábrica no agrega a un grupo que ya tiene 100 miembros y lo marca lleno',
    fullFactoryResult.ok === true &&
      fullFactoryResult.filled.full === true &&
      fullFactoryAdds.length === 0 &&
      fullFactoryResult.group.full === true
  )
  const hundred = Array.from({ length: 100 }, (_, i) => ({ id: `5031200${String(i).padStart(4, '0')}@s.whatsapp.net` }))
  const fullSent = []
  const fullSock = {
    __subbot: fullSub,
    user: { id: `${fullSub}@s.whatsapp.net` },
    groupGetInviteInfo: async () => ({ id: '120363000000000401@g.us' }),
    groupFetchAllParticipating: async () => ({
      '120363000000000401@g.us': { subject: 'AKATSUKI SPAM', participants: hundred },
      '120363000000000402@g.us': { subject: 'OTRO SPAM', participants: hundred }
    }),
    sendMessage: async (jid) => {
      fullSent.push(jid)
    }
  }
  const fullBroadcast = await spamBotRun(fullSock, () =>
    broadcast(fullSock, { id: 'c_full', name: 'Llena', type: 'texto', content: { text: 'hola' } }, { respectFull: true })
  )
  check(
    'La programación omite solo el grupo especial de 100 miembros y sigue con los demás',
    fullBroadcast.sent === 1 &&
      fullBroadcast.allFull === false &&
      fullBroadcast.full.length === 1 &&
      fullBroadcast.full[0].id === '120363000000000401@g.us' &&
      fullSent.includes('120363000000000402@g.us') &&
      !fullSent.includes('120363000000000401@g.us')
  )
  const onlyFullSock = {
    __subbot: fullSub,
    user: { id: `${fullSub}@s.whatsapp.net` },
    groupGetInviteInfo: async () => ({ id: '120363000000000401@g.us' }),
    groupFetchAllParticipating: async () => ({
      '120363000000000401@g.us': { subject: 'AKATSUKI SPAM', participants: hundred }
    }),
    sendMessage: async () => {
      throw new Error('no debería enviar al grupo especial lleno')
    }
  }
  const onlyFullBroadcast = await spamBotRun(onlyFullSock, () =>
    broadcast(onlyFullSock, { id: 'c_full2', name: 'Llena', type: 'texto', content: { text: 'hola' } }, { respectFull: true })
  )
  check(
    'Si el único grupo de la programación es el especial lleno, avisa que todos están llenos',
    onlyFullBroadcast.sent === 0 && onlyFullBroadcast.allFull === true && onlyFullBroadcast.full.length === 1
  )
  await fs.remove(path.join(config.dataDir, 'spam', 'subbots', fullSub))
  const sentTo = []
  const fakeSpamSock = {
    __subbot: '99999999991',
    user: { id: '99999999991@s.whatsapp.net' },
    groupFetchAllParticipating: async () => ({
      '120363000000000001@g.us': { subject: 'GRUPO PRUEBA', participants: [{ id: '1@s.whatsapp.net' }] }
    }),
    sendMessage: async (jid, payload) => {
      sentTo.push({ jid, payload })
    }
  }
  const spamResult = await spamBotRun(fakeSpamSock, () =>
    broadcast(fakeSpamSock, { id: 'c_test', name: 'Prueba', type: 'texto', content: { text: 'hola' } })
  )
  check(
    'Al enviar se autorizan todos los grupos y se manda el mensaje',
    spamResult.sent === 1 && sentTo.length === 1 && sentTo[0].jid === '120363000000000001@g.us'
  )
  await fs.remove(path.join(config.dataDir, 'spam', 'subbots', '99999999991'))
  const pendingSub = '99999999992'
  const pendingDir = path.join(config.dataDir, 'spam', 'subbots', pendingSub)
  await fs.ensureDir(pendingDir)
  await fs.writeJson(path.join(pendingDir, 'store.json'), {
    groups: {
      '120363000000000002@g.us': {
        id: '120363000000000002@g.us',
        name: 'PENDIENTE',
        status: 'pendiente',
        selected: true,
        addedAt: Date.now(),
        sendsToday: 0
      }
    }
  })
  const sentPending = []
  const pendingSock = {
    __subbot: pendingSub,
    user: { id: `${pendingSub}@s.whatsapp.net` },
    groupFetchAllParticipating: async () => ({}),
    sendMessage: async (jid, payload) => {
      sentPending.push({ jid, payload })
    }
  }
  const pendingResult = await spamBotRun(pendingSock, () =>
    broadcast(pendingSock, { id: 'c_test2', name: 'Prueba', type: 'texto', content: { text: 'hola' } })
  )
  check(
    'Un grupo pendiente de un subbot se autoriza solo y recibe el mensaje',
    pendingResult.sent === 1 && sentPending.length === 1 && sentPending[0].jid === '120363000000000002@g.us'
  )
  await fs.remove(pendingDir)

  group('Tarot y signo del zodiaco')
  const tarotPlugin = (await import('../plugins/fun/tarot.js')).default
  let tarotResp = ''
  await tarotPlugin.run(
    { reply: async (body) => { tarotResp += String(body) } },
    { text: 'Que soy Géminis? Nací en 4 de junio', prefix: '.' }
  )
  check('El tarot detecta el signo por la fecha de nacimiento', tarotResp.includes('Géminis'))
  check('El tarot muestra tres cartas', tarotResp.includes('Pasado') && tarotResp.includes('Presente') && tarotResp.includes('Futuro'))
  check(
    'El tarot detecta el signo por fecha numérica',
    (await import('../plugins/fun/tarot.js')).signFromText('nací 04/06/2000')?.name === 'Géminis'
  )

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
  check('La clase muestra el nombre de la academia', lessonText.includes('ACADEMIA DE CUERVO GÉMINIS'))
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
  check('El curso enseña a crear un bot desde cero', LESSONS[0].title.includes('plano') && LESSONS[2].title.toLowerCase().includes('carpeta'))
  check('La clase de Termux incluye la actualización', buildLessonMessage({ index: getLesson(2) }).includes('pkg update'))
  check('La clase de carpeta incluye nombre y npm', (() => { const t = buildLessonMessage({ index: getLesson(3) }); return t.includes('mkdir') && t.includes('npm init') })())
  check('La clase de vinculación incluye el código de 8 dígitos', buildLessonMessage({ index: getLesson(7) }).includes('requestPairingCode'))

  group('Bienvenida predeterminada')
  check('La bienvenida viene desactivada por defecto', config.defaults.welcome === false)
  const welcomeText = groupText({
    chat: {},
    action: 'add',
    participant: '50311112222@s.whatsapp.net',
    groupName: 'Comunidad de programación',
    groupSize: 12,
    botName: config.botName
  })
  check('La bienvenida menciona al usuario', welcomeText.includes('@50311112222'))
  check('La bienvenida muestra el grupo y los miembros', welcomeText.includes('Comunidad de programación') && welcomeText.includes('12'))
  check(
    'La bienvenida invita a la academia y al menú',
    welcomeText.includes(`${config.prefix[0]}clase 1`) && welcomeText.includes(`${config.prefix[0]}menucat`)
  )
  const customWelcome = groupText({
    chat: { welcomeText: 'Hola @user, bienvenido a @group (@count) por @bot' },
    action: 'add',
    participant: '50311112222@s.whatsapp.net',
    groupName: 'Taller',
    groupSize: 5,
    botName: config.botName
  })
  check(
    'La bienvenida personalizada reemplaza las variables',
    customWelcome.includes('@50311112222') && customWelcome.includes('Taller') && customWelcome.includes('5') && customWelcome.includes(config.botName)
  )

  group('Descripciones de comunidad')
  const communityText = buildCommunityDescription('!')
  check('La descripción de comunidad cabe en WhatsApp', communityText.length <= DESCRIPTION_LIMIT, `${communityText.length} caracteres`)
  check(
    'La descripción explica cómo crear el bot',
    communityText.includes('crear tu bot') && communityText.includes('Termux') && communityText.includes('Baileys')
  )
  check('La descripción incluye el curso y los comandos', communityText.includes('!clase') && communityText.includes('!menucat'))
  const academyText = buildStudentsDescription('#')
  check('La descripción de academia cabe en WhatsApp', academyText.length <= DESCRIPTION_LIMIT)
  check('La descripción de academia usa el prefijo dado', academyText.includes('#progreso'))
  check(
    'Hay presets de descripción para comunidad y academia',
    Boolean(DESCRIPTION_PRESETS.comunidad && DESCRIPTION_PRESETS.academia)
  )

  group('Academia: alumnos y cumplimiento')
  const alumno = '50399998888@s.whatsapp.net'
  markSeen(alumno, 1, 'Alumno Prueba')
  markSeen(alumno, 2, 'Alumno Prueba')
  setCompliance(alumno, 1, { done: true, by: 'owner' })
  const avance = progressOf(alumno)
  check('La academia guarda las clases vistas', avance.seen.includes(2))
  check('La academia guarda el cumplimiento', avance.done.includes(1) && avance.percent > 0)
  check('La barra de progreso refleja el avance', bar(4, 16).startsWith('█') && bar(0, 16).startsWith('░'))
  check(
    'El alumno aparece en la lista con su avance',
    listStudents().some((student) => student.id === '50399998888' && student.done === 1 && student.name === 'Alumno Prueba')
  )
  check('Solo owner o admin pueden calificar', canGrade({ isOwner: true }) && canGrade({ isAdmin: true }) && !canGrade({}))

  let academiaRespuesta = ''
  const academiaMsg = {
    chat: '120363000000000001@g.us',
    raw: {},
    isGroup: true,
    pushName: 'Alumno Prueba',
    sender: alumno,
    mentionedJid: [alumno],
    reply: async (body) => { academiaRespuesta += String(body) }
  }

  const anotarPlugin = (await import('../plugins/main/anotar.js')).default
  await anotarPlugin.run(academiaMsg, {
    args: ['2', 'cumple', 'hizo la tarea'],
    isOwner: true,
    isAdmin: false,
    metadata: {}
  })
  check('anotar registra el cumplimiento de una clase', academiaRespuesta.includes('cumple') && progressOf(alumno).done.includes(2))
  check('anotar guarda la nota del profesor', academiaRespuesta.includes('hizo la tarea'))

  academiaRespuesta = ''
  await anotarPlugin.run(academiaMsg, { args: ['2', 'cumple'], isOwner: false, isAdmin: false, metadata: {} })
  check('anotar rechaza a quien no es profesor', academiaRespuesta.includes('Solo el propietario'))

  academiaRespuesta = ''
  const alumnosPlugin = (await import('../plugins/main/alumnos.js')).default
  await alumnosPlugin.run({ ...academiaMsg, mentionedJid: [] }, { args: [], isOwner: true, isAdmin: false })
  check('alumnos lista a los registrados', academiaRespuesta.includes('Alumno Prueba') && academiaRespuesta.includes('/16'))

  academiaRespuesta = ''
  await alumnosPlugin.run({ ...academiaMsg, mentionedJid: [] }, { args: [], isOwner: false, isAdmin: false })
  check('alumnos no se muestra a usuarios sin permiso', academiaRespuesta.includes('Solo el propietario'))

  academiaRespuesta = ''
  const progresoPlugin = (await import('../plugins/main/progreso.js')).default
  await progresoPlugin.run({ ...academiaMsg, mentionedJid: [] }, {})
  check('progreso muestra el avance del alumno', academiaRespuesta.includes('2/16') && academiaRespuesta.includes('MI PROGRESO'))

  delete db.data.users['50399998888']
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
    args: ['random'],
    text: 'random'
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

  // Registro semanal: guarda datos, muestra botones y asigna el día.
  const sorteoChat = '120363000000000000@g.us'
  db.data.sorteos = db.data.sorteos || {}
  delete db.data.sorteos[sorteoChat]
  salida.length = 0
  const enviosSorteo = []
  const registroConn = { sendMessage: async (_chat, content) => { enviosSorteo.push(content) } }
  await sorteoPlugin.run(fakeMsg('50311111111@s.whatsapp.net', ''), {
    conn: registroConn,
    metadata,
    args: ['Ana', '|', '+503', '1111', '2222', '|', 'Netflix'],
    text: 'Ana | +503 1111 2222 | Netflix'
  })
  const registroTexto = [salida.join('\n'), ...enviosSorteo.map((content) => content.text || '')].join('\n')
  check(
    'El registro de sorteo guarda nombre, número y premio',
    registroTexto.includes('SORTEO AGREGADO') &&
      registroTexto.includes('Ana') &&
      registroTexto.includes('+503 1111 2222') &&
      registroTexto.includes('Netflix') &&
      db.data.sorteos[sorteoChat]?.entries?.length === 1
  )
  const botonesDia = enviosSorteo.flatMap((content) => content.nativeFlow || [])
  const filasDia = botonesDia.find((button) => button.sections)?.sections?.[0]?.rows || []
  check(
    'El registro muestra la lista Seleccionar día con Hoy y los días de la semana',
    filasDia.length === 8 &&
      filasDia[0].title.includes('Hoy') &&
      filasDia.some((row) => /^sorteo dia \d+ 0$/.test(row.id || ''))
  )
  salida.length = 0
  await sorteoPlugin.run(fakeMsg('50322222222@s.whatsapp.net', ''), {
    conn: registroConn,
    metadata,
    args: ['dia', '1', '0'],
    text: 'dia 1 0'
  })
  check(
    'Otro usuario no puede elegir el día de un sorteo ajeno',
    salida.join('\n').includes('Solo la persona') && db.data.sorteos[sorteoChat].entries[0].day === null
  )
  salida.length = 0
  await sorteoPlugin.run(fakeMsg('50311111111@s.whatsapp.net', ''), {
    conn: registroConn,
    metadata,
    args: ['dia', '1', '0'],
    text: 'dia 1 0'
  })
  check(
    'El dueño del sorteo anota el día con el botón',
    db.data.sorteos[sorteoChat].entries[0].day === 0 && salida.join('\n').includes('LUNES')
  )
  salida.length = 0
  await sorteoPlugin.run(fakeMsg('50311111111@s.whatsapp.net', ''), {
    conn: registroConn,
    metadata,
    args: ['list'],
    text: 'list'
  })
  const listaTexto = salida.join('\n')
  check(
    'La lista semanal muestra el sorteo en su día',
    listaTexto.includes('Registro de actividad semanal') &&
      listaTexto.includes('LUNES') &&
      listaTexto.includes('Ana | +503 1111 2222 | Netflix')
  )
  delete db.data.sorteos[sorteoChat]

  group('Economía')
  const ecoUser = '50344444444@s.whatsapp.net'
  const ecoOther = '50355555555@s.whatsapp.net'
  delete db.data.users['50344444444']
  delete db.data.users['50355555555']
  const ecoRun = async (command, args = [], sender = ecoUser, isOwner = false) => {
    salida.length = 0
    const plugin = getPlugin(command)
    await plugin.run(fakeMsg(sender, args.join(' ')), {
      args,
      text: args.join(' '),
      db,
      metadata,
      isOwner,
      max: {}
    })
    return salida.join('\n')
  }
  check('Los comandos de economía están cargados', ['balance', 'economyinfo', 'daily', 'work', 'deposit', 'withdraw', 'givecoins', 'economyboard', 'coinflip'].every((name) => getPlugin(name)?.category === 'economia'))
  const ecoDaily = await ecoRun('daily')
  const ecoUserData = db.user(ecoUser)
  check('daily da 100 monedas la primera vez', ecoDaily.includes('+100') && ecoUserData.coins === 100)
  const ecoDaily2 = await ecoRun('daily')
  check('daily bloquea el segundo intento del día', ecoDaily2.includes('Ya reclamaste') && ecoUserData.coins === 100)
  const ecoDeposit = await ecoRun('deposit', ['40'])
  check('deposit pasa monedas a la cartera al banco', ecoDeposit.includes('40') && ecoUserData.coins === 60 && ecoUserData.bank === 40)
  const ecoWithdraw = await ecoRun('withdraw', ['all'])
  check('withdraw saca todo el banco a la cartera', ecoWithdraw.includes('40') && ecoUserData.coins === 100 && ecoUserData.bank === 0)
  const ecoWork = await ecoRun('work')
  check('work suma entre 20 y 60 monedas', ecoWork.includes('Trabajaste') && ecoUserData.coins >= 120 && ecoUserData.coins <= 160)
  const ecoWork2 = await ecoRun('work')
  check('work tiene tiempo de espera', ecoWork2.includes('cansado'))
  const ecoMention = async (command, args) => {
    salida.length = 0
    const msg = fakeMsg(ecoUser, args.join(' '))
    msg.mentionedJid = [ecoOther]
    await getPlugin(command).run(msg, { args, text: args.join(' '), db, metadata, isOwner: false, max: {} })
    return salida.join('\n')
  }
  const ecoGive = await ecoMention('givecoins', ['@Luis', '25'])
  check('givecoins transfiere monedas al usuario mencionado', ecoGive.includes('Transferiste') && db.user(ecoOther).coins === 25)
  const ecoGiveBad = await ecoMention('givecoins', ['@Luis', '99999'])
  check('givecoins rechaza saldo insuficiente', ecoGiveBad.includes('Solo tienes'))
  const ecoBalance = await ecoRun('balance')
  check('balance muestra cartera, banco y total', ecoBalance.includes('Cartera') && ecoBalance.includes('Banco') && ecoBalance.includes('Total'))
  const ecoBoard = await ecoRun('economyboard')
  check('economyboard lista a los usuarios con monedas', ecoBoard.includes('50344444444') && ecoBoard.includes('50355555555'))
  const ecoFlipBad = await ecoRun('coinflip', [])
  check('coinflip pide una cantidad válida', ecoFlipBad.includes('Uso'))
  const ecoCantidadMal = await ecoRun('coinflip', ['999999'])
  check('coinflip rechaza apuestas mayores al saldo', ecoCantidadMal.includes('Solo tienes'))
  delete db.data.users['50344444444']
  delete db.data.users['50355555555']

  group('Extras')
  const extraRun = async (command) => {
    salida.length = 0
    await getPlugin(command).run(fakeMsg(ecoUser, ''), { args: [], text: '', db, metadata, max: {}, prefix: '.' })
    return salida.join('\n')
  }
  check('Los comandos extras están cargados', ['botwsp', 'numerovirtual', 'redes', 'multijuegos'].every((name) => getPlugin(name)?.category === 'extras'))
  const extraBot = await extraRun('botwsp')
  check('botwsp muestra el nombre del bot y los subbots', extraBot.includes(config.botName) && extraBot.includes('Subbots'))
  const nv = await import('../lib/numerovirtual.js')
  const nvHtml = '<a href="https://www.smspinverify.com/free-number?number=15055429026" class="fn-num-item"><span class="nflag">🇺🇸</span>\n          +1 (505) 542-9026        </a>'
  const nvParsed = nv.extractNumbers(nvHtml)
  check('numerovirtual lee número y país de la lista', nvParsed.length === 1 && nvParsed[0].digits === '15055429026' && nvParsed[0].flag === '🇺🇸' && nvParsed[0].pretty === '+1 (505) 542-9026')
  const nvEmojis = nv.assignEmojis([{ digits: '1' }, { digits: '2' }])
  check('numerovirtual da un emoji visible a cada número', nvEmojis.every((item) => typeof item.emoji === 'string' && item.emoji.length > 0 && item.emoji !== '•'))
  check('ultimocodigo está cargado en extras', getPlugin('ultimocodigo')?.category === 'extras' && getPlugin('codigosms')?.name === 'ultimocodigo')
  const nvHtmlMsgs = '<div class="fn-msg-card"><div class="fn-msg-body">Code 123456</div><div class="fn-msg-from">From: 555</div><div class="fn-msg-time">now</div></div>'
  check('numerovirtual cuenta SMS con 0 como libre', nv.countMessages(nvHtmlMsgs) === 1 && nv.countMessages('<div>sin mensajes</div>') === 0)
  nv.resetState()
  const nvBoard = nv.createBoard({ id: 'nvboard1', remoteJid: '120363000000000000@g.us', fromMe: true }, nvParsed)
  check('numerovirtual asigna un emoji al número libre', nvBoard.items.length === 1 && typeof nvBoard.items[0].emoji === 'string' && nvBoard.items[0].emoji.length > 0)
  const nvSent = []
  const nvConn = { sendMessage: async (_chat, content) => { nvSent.push(content); return {} } }
  const nvMsg = (emoji, sender = '50344444444@s.whatsapp.net') => ({ chat: '120363000000000000@g.us', sender, senderNumber: sender.split('@')[0], fromMe: false, message: { reactionMessage: { text: emoji, key: { id: 'nvboard1' } } } })
  const nvOk = await nv.handleVirtualReaction(nvConn, nvMsg(nvBoard.items[0].emoji))
  const nvText = nvSent.find((c) => c.text)?.text || ''
  check('numerovirtual entrega el número al reaccionar con su emoji', nvOk === true && nvText.includes('15055429026') && nvSent.some((c) => c.react?.text === '✅'))
  const nvAgain = await nv.handleVirtualReaction(nvConn, nvMsg(nvBoard.items[0].emoji, '50355555555@s.whatsapp.net'))
  check('numerovirtual avisa que el número ya fue tomado', nvAgain === true && nvSent.some((c) => String(c.text || '').includes('ya fue tomado')))
  const nvOther = await nv.handleVirtualReaction(nvConn, nvMsg('🙂'))
  check('numerovirtual ignora reacciones que no son de la lista', nvOther === false)
  const extraLinks = await extraRun('redes')
  check('redes muestra el grupo oficial', extraLinks.includes(config.menu.groupUrl))
  const extraGames = await extraRun('multijuegos')
  check('multijuegos lista los juegos reales', extraGames.includes('.moneda') && extraGames.includes('Total:'))

  group('Tienda (.shop)')
  const shopPlugin = getPlugin('shop')
  check('El comando shop existe con todos sus alias', ['shop', 'menushop', 'setpago', 'netflix', 'addfactura', 'shopdel'].every((name) => getPlugin(name)?.name === 'shop'))
  const shopChat = {}
  const shopReplies = []
  const shopMsg = {
    chat: '120363000000000000@g.us',
    isGroup: true,
    raw: {},
    reply: async (body) => { shopReplies.push(String(body)) }
  }
  const shopConn = { sendMessage: async (_chat, content) => { shopReplies.push(String(content.text)) } }
  const shopRun = async ({ command, text = '', args = [], isAdmin = false, isOwner = false, metadata = { subject: 'Grupo de prueba' } }) => {
    shopReplies.length = 0
    await shopPlugin.run(shopMsg, {
      conn: shopConn,
      chat: shopChat,
      command,
      text,
      args,
      prefix: '.',
      isAdmin,
      isOwner,
      max: {},
      metadata
    })
    return shopReplies.join('\n')
  }
  const shopDenied = await shopRun({ command: 'shop', args: ['on'] })
  check('Solo admins pueden activar la tienda', shopChat.shop?.enabled !== true && shopDenied.includes('administrador'))
  await shopRun({ command: 'shop', args: ['on'], isAdmin: true })
  check('Un admin activa la tienda del grupo', shopChat.shop?.enabled === true)
  const shopSinConfig = await shopRun({ command: 'pago' })
  check('Sección sin configurar avisa al usuario', shopSinConfig.includes('no está configurada'))
  const shopSet = await shopRun({ command: 'setpago', text: '💳 Transferencia\nCuenta: 1234', args: ['💳 Transferencia\nCuenta:', '1234'], isAdmin: true })
  check('Un admin guarda una sección con saltos de línea', shopSet.includes('Pagos') && shopChat.shop.sections.pago.includes('\n'))
  const shopPago = await shopRun({ command: 'pago' })
  check('La sección muestra el contenido configurado', shopPago.includes('Transferencia') && shopPago.includes('Cuenta: 1234'))
  const shopStatus = await shopRun({ command: 'shopstatus', isAdmin: true })
  check('shopstatus cuenta 1/23 secciones', shopStatus.includes('1/23') && shopStatus.includes('Netflix'))
  const shopMenu = await shopRun({ command: 'menushop' })
  check('menushop lista control, productos, configuración, facturas y limpieza', ['shop on', 'setpago', 'netflix', 'addfactura', 'shopdel all'].every((item) => shopMenu.includes(item)))
  const facturaCreada = await shopRun({ command: 'addfactura', args: ['Ana', '30', 'Netflix'], text: 'Ana 30 Netflix', isAdmin: true })
  check('Se crea una factura de ciclo', shopChat.shop.facturas.length === 1 && facturaCreada.includes('Ana'))
  const venceAntes = shopChat.shop.facturas[0].vence
  await shopRun({ command: 'facturapaga', args: ['1'], text: '1', isAdmin: true })
  check('facturapaga renueva el vencimiento', shopChat.shop.facturas[0].estado === 'pagada' && shopChat.shop.facturas[0].vence > venceAntes)
  const shopLista = await shopRun({ command: 'verfactura', isAdmin: true })
  check('verfactura lista facturas', shopLista.includes('#1') && shopLista.includes('Ana'))
  const shopDelSeccion = await shopRun({ command: 'shopdel', args: ['pago'], text: 'pago', isAdmin: true })
  check('shopdel borra una sección', shopDelSeccion.includes('Pagos') && !shopChat.shop.sections.pago)
  await shopRun({ command: 'shopdel', args: ['all'], text: 'all', isAdmin: true })
  check('shopdel all limpia secciones y facturas', Object.keys(shopChat.shop.sections).length === 0 && shopChat.shop.facturas.length === 0 && shopChat.shop.enabled === false)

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

  group('Menú de secciones')
  const menuCategories = getCategoriesWithCount()
  const menuVisible = menuCategories.filter((category) => category.commands.length)
  const catalog = buildCatalog({
    categories: menuCategories,
    prefix: '.',
    userName: 'Tester',
    mode: 'Grupo'
  })
  check('El directorio lista todas las secciones reales', menuVisible.every((category) => catalog.includes(`.menucat ${category.id}`)))
  check(
    'El directorio muestra el conteo real de cada sección',
    menuVisible.every((category) => catalog.includes(`*${category.commands.length}* comandos`))
  )
  check('El directorio no inventa secciones vacías', !catalog.includes('.menucat ia'))

  const toolsCategory = findCategory(menuVisible, 'tools')
  check('Los alias de sección funcionan', toolsCategory?.id === 'herramientas' && findCategory(menuVisible, 'download')?.id === 'descargas' && findCategory(menuVisible, 'gc')?.id === 'group')
  const toolsPage = buildCategoryPage({ category: toolsCategory, prefix: '.', total: menuVisible.length })
  check(
    'La página de sección lista solo sus comandos',
    toolsCategory.commands.every((plugin) => toolsPage.includes(`.${plugin.name}`)) &&
      !toolsPage.includes('.sorteo')
  )
  check('La página lista los comandos con la flecha ➺', toolsPage.includes(`${toolsCategory.emoji} ➺ .`))
  check('La página muestra la cantidad', toolsPage.includes(`*${toolsCategory.commands.length}* 𝐜𝐨𝐦𝐚𝐧𝐝𝐨𝐬`))

  const ownerCategory = findCategory(menuVisible, 'owner')
  const ownerPage = buildOwnerPage({ category: ownerCategory, prefix: '.', isOwner: true })
  check('El menú owner tiene su encabezado', ownerPage.includes('𝗠𝗘𝗡𝗨 𝗢𝗪𝗡𝗘𝗥'))
  check('El menú owner muestra versión, estado y acceso', ownerPage.includes('Versión') && ownerPage.includes('Estado: ⚫ Abierto') && ownerPage.includes('Acceso: owner ✅'))
  check(
    'El menú owner lista exactamente los comandos de owner',
    ownerCategory.commands.every((plugin) => ownerPage.includes(`#${plugin.name}`)) &&
      !ownerPage.includes('#sorteo')
  )
  check('El menú owner cuenta los comandos reales', ownerPage.includes(`${ownerCategory.commands.length} comandos`))

  const largo = splitMessage(`${'linea de prueba\n'.repeat(400)}`)
  check('Los menús largos se parten en varios mensajes', largo.length > 1 && largo.every((part) => part.length <= 3600))

  const menuCatPlugin = (await import('../plugins/main/menucat.js')).default
  let menuRespuesta = ''
  const menuConn = { sendMessage: async (_chat, content) => { menuRespuesta += content.text || '' } }
  const menuMsg = {
    chat: '120363000000000000@g.us',
    raw: {},
    isGroup: true,
    pushName: 'Tester',
    sender: '50311111111@s.whatsapp.net',
    reply: async (body) => { menuRespuesta += String(body) }
  }
  await menuCatPlugin.run(menuMsg, {
    args: ['owner'],
    conn: menuConn,
    prefix: '.',
    categories: menuCategories,
    isOwner: false
  })
  check('Un usuario normal no abre el menú owner', menuRespuesta.includes('propietario'))
  menuRespuesta = ''
  await menuCatPlugin.run(menuMsg, {
    args: ['tools'],
    conn: menuConn,
    prefix: '.',
    categories: menuCategories,
    isOwner: false
  })
  check('menucat abre una sección por alias', menuRespuesta.includes('HERRAMIENTAS'))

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

  group('Registro de actividad')
  const marker = `prueba-${Date.now()}`
  const entry = activity.message({ chat: 'prueba@g.us', isGroup: true, sender: '50300000000', body: marker })
  check('El registro crea una entrada con fecha y tipo', Boolean(entry?.at && entry.type === 'message'))
  check(
    'La entrada recorta y guarda el texto del mensaje',
    activity.recent(5).some((item) => item.body === marker)
  )
  check(
    'El resumen cuenta los mensajes registrados',
    activity.summary().counts.message >= 1
  )
  await activity.flush()
  const activityPath = path.join(config.dataDir, 'logs', 'activity.log')
  const activityRaw = (await fs.readFile(activityPath, 'utf8').catch(() => ''))
  check('El registro se escribe en data/logs/activity.log', activityRaw.includes(marker))

  group('Watchdog')
  const now = Date.now()
  check(
    'Conexión sana: no interviene',
    evaluateHealth({ connected: true, socketOpen: true, lastPongAt: now - 1000, now }).action === 'ok'
  )
  check(
    'Conexión callada: manda un ping',
    evaluateHealth({ connected: true, socketOpen: true, lastPongAt: now - 3 * 60 * 1000, now }).action ===
      'ping'
  )
  check(
    'Socket mudo: reconecta',
    evaluateHealth({ connected: true, socketOpen: true, lastPongAt: now - 6 * 60 * 1000, now }).action ===
      'reconnect'
  )
  check(
    'Socket cerrado: reconecta tras el margen',
    evaluateHealth({ connected: false, socketOpen: false, lastOpenAt: now - 2 * 60 * 1000, now })
      .action === 'reconnect'
  )
  check(
    'Sin conexión mucho tiempo: reinicia',
    evaluateHealth({ connected: false, socketOpen: false, lastOpenAt: now - 11 * 60 * 1000, now })
      .action === 'restart'
  )
  check(
    'Con el bot cerrándose no hace nada',
    evaluateHealth({ connected: false, socketOpen: false, stopping: true, now }).action === 'idle'
  )

  group('BOTCRAFT IA')
  check('Normaliza el texto sin tildes', normalize('Instalación de Baileys') === 'instalacion de baileys')
  check('Descarta palabras vacías', !tokenize('que como para instalar').includes('que'))
  const ranked = rankLessons('no puedo instalar baileys en termux')
  check('Encuentra clases para la duda', ranked.length > 0, `${ranked.length} coincidencias`)
  const local = localAnswer('me sale un error al instalar baileys en termux')
  check('La respuesta del curso cita una clase', local.includes('Clase') && local.includes('#clase'))
  check('La respuesta del curso tiene pasos', local.includes('Pasos'))
  check('Una duda desconocida pide más datos', localAnswer('receta de tamales').includes('pantalla'))
  check('Reconoce un saludo', isChatter('Hola') === true && isChatter('que pasa') === true)
  check('No toma una duda como saludo', isChatter('no me deja instalar nano') === false)
  check(
    'La charla social no despierta al tutor',
    isChatter('Déjame comer') === true && isChatter('Esta comiendo dejala') === true
  )
  check(
    'En grupos solo responde temas del curso',
    isCourseTalk('me sale error al instalar baileys') === true &&
      isCourseTalk('Esta comiendo dejala') === false
  )
  const diagStored = diagnosticQuestion({ current: 7 })
  check(
    'No afirma la clase del avance como dicha por el alumno',
    !diagStored.includes('Ya anoté') && diagStored.includes('clase 7'),
    diagStored.slice(0, 60)
  )
  check('Pide datos cuando falta el error', needsDetails('no me deja instalar nano') === true)
  check('Con error y detalle no pide datos', needsDetails('en termux npm start falla con error ENOENT package.json') === false)
  check('El diagnóstico pregunta pantalla y clase', diagnosticQuestion().includes('pantalla') && diagnosticQuestion().includes('En qué clase vas'))
  const diag = await answerQuestion({ chat: 'test-diag', question: 'porque no me deja nano', jid: '50375638328@s.whatsapp.net' })
  check('Una duda corta recibe el diagnóstico', diag.source === 'diagnóstico' && diag.parts.join('').includes('pantalla'))
  const prompt = buildSystemPrompt()
  check('El prompt incluye el temario', prompt.includes('CUERVO GÉMINIS IA') && prompt.includes('Clase 1:'))
  check('El temario respeta el límite', buildKnowledgeBase(600).length <= 600)
  const tutorChat = {
    isGroup: false,
    sender: '50375638328@s.whatsapp.net',
    senderNumber: '50375638328',
    chat: '50375638328@s.whatsapp.net',
    body: 'tengo un error al conectar el bot',
    fromMe: false
  }
  check('El tutor empieza apagado', isIaOn(tutorChat) === false)
  check('El tutor se enciende', setIa(tutorChat, true) === true && isIaOn(tutorChat) === true)
  check('Responde a una duda', shouldAnswer(tutorChat) === true)
  check('No responde a sus propios mensajes', shouldAnswer({ ...tutorChat, fromMe: true }) === false)
  check('No responde mensajes muy cortos', shouldAnswer({ ...tutorChat, body: 'ok' }) === false)
  check('No responde a un saludo', shouldAnswer({ ...tutorChat, body: 'Hola' }) === false)
  check('No responde a "que pasa"', shouldAnswer({ ...tutorChat, body: 'Que pasa' }) === false)
  check('El cooldown es un número', Number.isFinite(cooldownLeft(tutorChat.chat)))
  check('El comando botcraftia está cargado', plugins.some((plugin) => plugin.name === 'botcraftia'))
  check('Sin llave no hay visión', iaStatus().vision === null)
  const shot = await analyzeScreenshot({ buffer: Buffer.alloc(10), jid: '50375638328@s.wat.me' })
  check('Sin llave pide el error escrito', shot.source === 'sin-visión' && shot.parts.join('').includes('AI_VISION_API_KEY'))
  check('El aviso de imagen nombra la pantalla', shot.parts.join('').includes('Qué ves en pantalla'))
  check('Detecta la clase que dice el alumno', detectClass('Clase 4') === 4 && detectClass('voy por la clase 9') === 9)
  check('Ignora un número que no es clase', detectClass('50377778888') === null)
  check('Detecta la plataforma', detectPlatform('estoy en Termux') === 'Termux' && detectPlatform('mi VPS') === 'PC o VPS')
  const clase4 = lessonAnswer(4)
  check('La clase 4 explica las carpetas', clase4.includes('plugins') && clase4.includes('session'))
  check('La clase 4 trae el comando de carpetas', clase4.includes('mkdir'))
  check('La clase 4 comparte el grupo', clase4.includes('chat.whatsapp.com/HhtHXuiEHspHikTCiBmOiv'))
  const saidClass = await answerQuestion({ chat: 'test-clase4', question: 'Clase 4', jid: '50375638328@s.whatsapp.net' })
  check('Si dice su clase no repite el diagnóstico', saidClass.source === 'clase' && !saidClass.parts.join('').includes('En qué clase vas'))
  check('Le responde con su clase, no con la guardada', saidClass.parts.join('').includes('clase 4'))
  const facts = buildFacts()
  check('Los datos fijos traen la instalación real', facts.includes('npm install https://github.com/Andresv27728/baileys-beta'))
  check('Los datos fijos avisan que el nombre no está en npm', facts.includes('NO está publicado en npm'))
  check('Los datos fijos traen el grupo', facts.includes('chat.whatsapp.com/HhtHXuiEHspHikTCiBmOiv'))
  const diag4 = diagnosticQuestion({ current: 4, title: 'Carpetas' }, { current: 4, platform: 'Termux' })
  check('Con la clase dicha no la vuelve a pedir', !diag4.includes('En qué clase vas'))
  check('El diagnóstico manda al grupo', diag4.includes('chat.whatsapp.com/HhtHXuiEHspHikTCiBmOiv'))
  setIa(tutorChat, false)
  check('El tutor se apaga', isIaOn(tutorChat) === false)

  group('Subbots')
  const lidMeta = {
    participants: [
      { id: '13322284862@lid', phoneNumber: '60366654574627@s.whatsapp.net', name: 'SPAM WINTERS' }
    ]
  }
  check(
    'La mención normal se toma como número',
    targetNumber({ mentionedJid: ['60366654574627@s.whatsapp.net'] }, '@60366654574627', lidMeta) === '60366654574627'
  )
  check(
    'La mención con LID se resuelve al teléfono real',
    targetNumber({ mentionedJid: ['13322284862@lid'] }, '@13322284862', lidMeta) === '60366654574627'
  )
  check('Un LID sin datos de grupo no se toma como teléfono', phoneFromJid('13322284862@lid', null) === '')
  check(
    'Sin mención se usa el número escrito',
    targetNumber({}, '50312345678', lidMeta) === '50312345678'
  )
  const subPlugins = await Promise.all(
    ['addsub', 'delsub', 'subbots', 'subname', 'subpausa', 'subinfo'].map(
      async (name) => (await import(`../plugins/subbots/${name}.js`)).default
    )
  )
  const codePlugin = (await import('../plugins/owner/code.js')).default
  check(
    'Los comandos de subbots son solo para el dueño',
    subPlugins.every((plugin) => plugin.owner === true) && codePlugin.owner === true
  )

  group('Crear comandos (.crearcmd)')
  const crearPlugin = (await import('../plugins/sistema/crearcmd.js')).default
  check('El comando crearcmd está cargado', plugins.some((plugin) => plugin.name === 'crearcmd'))
  const runCrear = async (args, prefix = '.') => {
    const calls = []
    const fakeM = { chat: '120363000000000000@g.us', raw: {} }
    const fakeCtx = {
      args,
      text: args.join(' '),
      prefix,
      conn: { sendMessage: async (_chat, content) => { calls.push(content) } }
    }
    await crearPlugin.run(fakeM, fakeCtx)
    const payload = calls.find((content) => content.nativeFlow) || calls[0] || {}
    return {
      calls,
      payload,
      text: calls.map((content) => String(content.text)).join('\n')
    }
  }
  const guia = await runCrear([])
  const guiaCrear = guia.text
  check('Sin argumentos muestra la guía y todos los comandos', guiaCrear.includes('COMANDOS EXISTENTES') && plugins.every((plugin) => guiaCrear.includes(`.${plugin.name}`)))
  check(
    'La guía larga se envía como texto normal y el botón va aparte',
    guia.calls.length === 2 &&
      !guia.calls[0].nativeFlow &&
      String(guia.calls[0].text).length > 1000 &&
      Boolean(guia.calls[1].nativeFlow)
  )
  check(
    'La guía trae botón para copiar la plantilla',
    /copiar/i.test(guia.payload.nativeFlow?.[0]?.text || '') &&
      String(guia.payload.nativeFlow?.[0]?.copy || '').includes("name: 'hola'")
  )
  const daily = await runCrear(['.daily'])
  const crearDaily = daily.text
  check(
    'Con .daily muestra su archivo, código y qué modificar',
    crearDaily.includes('plugins/economia/daily.js') &&
      crearDaily.includes("name: 'daily'") &&
      crearDaily.includes('economyOf') &&
      crearDaily.includes('QUÉ DEBES MODIFICAR') &&
      crearDaily.includes('```js')
  )
  check(
    'El código de .daily largo se envía como texto normal y el botón va aparte',
    daily.calls.length === 2 && !daily.calls[0].nativeFlow && Boolean(daily.calls[1].nativeFlow)
  )
  check(
    'El código de .daily trae botón para copiar el código completo',
    /copiar/i.test(daily.payload.nativeFlow?.[0]?.text || '') &&
      String(daily.payload.nativeFlow?.[0]?.copy || '').includes('economyOf')
  )
  check('Resuelve alias de comandos', (await runCrear(['diario'])).text.includes('plugins/economia/daily.js'))
  const nuevo = await runCrear(['.nuevo'])
  const crearNuevo = nuevo.text
  check(
    'Con un comando nuevo muestra la plantilla y el archivo a crear',
    crearNuevo.includes('plugins/main/nuevo.js') &&
      crearNuevo.includes("name: 'nuevo'") &&
      crearNuevo.includes('PLANTILLA') &&
      crearNuevo.includes('QUÉ DEBES MODIFICAR')
  )
  check(
    'La plantilla nueva se envía como texto normal y el botón de copiar va aparte',
    nuevo.calls.length === 2 &&
      !nuevo.calls[0].nativeFlow &&
      String(nuevo.payload.nativeFlow?.[0]?.copy || '').includes("name: 'nuevo'")
  )
  check('Acepta la categoría como segundo argumento', (await runCrear(['.nuevo', 'juegos'])).text.includes('plugins/juegos/nuevo.js'))

  group('Acciones de anime con GIF')
  check('Hay 25 acciones de anime', Object.keys(ACTIONS).length === 25, String(Object.keys(ACTIONS).length))
  check(
    'abrazar y besar usan la API gratuita de GIF',
    findAction('abrazar')?.api === 'hug' && findAction('besar')?.api === 'kiss' && findAction('abrazar')?.target === true
  )
  check('Los alias en inglés funcionan', findAction('hug')?.key === 'abrazar' && findAction('dance')?.key === 'bailar')
  check(
    'Los comandos de anime se cargan en su categoría',
    plugins.filter((plugin) => plugin.category === 'anime').length === 85
  )
  const abrazarPlugin = await import('../plugins/anime/abrazar.js')
  check('El archivo de abrazar es un plugin válido', abrazarPlugin.default?.name === 'abrazar')

  group('Menciones en los GIF de anime')
  const gifLidMeta = {
    participants: [
      { id: '13322284862@lid', phoneNumber: '50311111111@s.whatsapp.net', name: 'Ana' },
      { id: '24444444444@lid', phoneNumber: '50322222222@s.whatsapp.net', name: 'Luis' }
    ]
  }
  const gifAuthor = { sender: '13322284862@lid', mentionedJid: ['24444444444@lid'] }
  const hugMsg = buildActionMessage(ACTIONS.abrazar, gifAuthor, gifLidMeta)
  check(
    'El GIF menciona con el número real y el token coincide con mentions',
    hugMsg.mentions.includes('50311111111@s.whatsapp.net') &&
      hugMsg.mentions.includes('50322222222@s.whatsapp.net') &&
      hugMsg.caption.includes('@50311111111') &&
      hugMsg.caption.includes('@50322222222')
  )
  check('El GIF no usa JID ni LID en el texto', !hugMsg.caption.includes('@lid') && !hugMsg.caption.includes('@s.whatsapp.net'))
  const soloMsg = buildActionMessage(ACTIONS.bailar, { sender: '13322284862@lid' }, gifLidMeta)
  check(
    'El GIF en solitario menciona al autor con su número real',
    soloMsg.caption.includes('@50311111111') &&
      soloMsg.mentions.length === 1 &&
      soloMsg.mentions[0] === '50311111111@s.whatsapp.net'
  )

  group('Funciones .on / .off')
  const onPlugin = (await import('../plugins/admin/on.js')).default
  const offPlugin = (await import('../plugins/admin/off.js')).default
  const featChat = { welcome: false, goodbye: false, antilink: false, antispam: false, antiarabes: false, onlyAdmin: false, detect: false, nsfw: false, stickers: {} }
  const featOut = []
  const featMsg = { chat: '120363000000000000@g.us', raw: {}, reply: async (body) => featOut.push(String(body)) }
  await onPlugin.run(featMsg, { command: 'on', args: ['welcome'], text: 'welcome', chat: featChat, prefix: '.' })
  check('on activa la bienvenida', featChat.welcome === true && featOut.join('').includes('activado'))
  await offPlugin.run(featMsg, { command: 'off', args: ['welcome'], text: 'welcome', chat: featChat, prefix: '.' })
  check('off apaga la bienvenida', featChat.welcome === false && featOut.join('').includes('desactivado'))
  await onPlugin.run(featMsg, { command: 'on', args: ['modoadmin'], text: 'modoadmin', chat: featChat, prefix: '.' })
  await onPlugin.run(featMsg, { command: 'on', args: ['antiarabes'], text: 'antiarabes', chat: featChat, prefix: '.' })
  await onPlugin.run(featMsg, { command: 'on', args: ['nsfw'], text: 'nsfw', chat: featChat, prefix: '.' })
  await onPlugin.run(featMsg, { command: 'on', args: ['detect'], text: 'detect', chat: featChat, prefix: '.' })
  check(
    'on activa modoadmin, antiarabes, nsfw y detect',
    featChat.onlyAdmin && featChat.antiarabes && featChat.nsfw && featChat.detect
  )
  const featOut2 = []
  await onPlugin.run({ ...featMsg, reply: async (body) => featOut2.push(String(body)) }, { command: 'on', args: ['nada'], text: 'nada', chat: featChat, prefix: '.' })
  check('on sin función válida muestra la lista de funciones', featOut2.join('').includes('Funciones') && featOut2.join('').includes('Welcome'))
  check('findFeature reconoce alias como bye', findFeature('bye')?.id === 'bye' && findFeature('anti252')?.id === 'antiarabes')
  check('El plugin on es solo para administradores', onPlugin.admin === true && onPlugin.group === true)

  group('Stickers de administración')
  const stChat = { jid: 'prueba-sticker@g.us', stickers: {} }
  const stBuffer = Buffer.from('webp-prueba-'.repeat(30))
  await groupStickers.saveActionSticker(stChat, 'abrir', stBuffer)
  check('Guarda el sticker de abrir', groupStickers.matchActionSticker(stChat, stBuffer) === 'abrir')
  check('El estado marca abrir configurado', groupStickers.actionStatus(stChat).abrir === true && groupStickers.actionStatus(stChat).cerrar === false)
  const stFile = await groupStickers.getActionSticker(stChat, 'abrir')
  check('El sticker se guarda en disco para revelarlo', Buffer.isBuffer(stFile) && stFile.equals(stBuffer))
  await groupStickers.saveActionSticker(stChat, 'kick', Buffer.from('otro-sticker-'.repeat(30)))
  check('Un sticker distinto no coincide con abrir', groupStickers.matchActionSticker(stChat, Buffer.from('otro-sticker-'.repeat(30))) === 'kick')
  await groupStickers.removeActionSticker(stChat, 'abrir')
  check('Quitar abrir borra solo ese sticker', groupStickers.matchActionSticker(stChat, stBuffer) === null && groupStickers.actionStatus(stChat).kick === true)
  await groupStickers.removeAllActionStickers(stChat)
  check('quitartodo limpia todos los stickers', groupStickers.matchActionSticker(stChat, Buffer.from('otro-sticker-'.repeat(30))) === null)
  const stickerAdmPlugin = (await import('../plugins/admin/stickeradm.js')).default
  check('revelar es un comando de admin del grupo', stickerAdmPlugin.admin === true && stickerAdmPlugin.group === true && stickerAdmPlugin.alias.includes('quitartodo'))
  const stickerGeneral = (await import('../plugins/stickers/sticker.js')).default
  check('El sticker normal sigue disponible para todos', stickerGeneral.name === 'sticker' && !stickerGeneral.admin)

  group('Crear Gmail y quitar fondo')
  const gmailPlugin = (await import('../plugins/herramientas/creargmail.js')).default
  const gmailCalls = []
  await gmailPlugin.run(
    { chat: 'x@g.us', raw: {}, reply: async () => {} },
    { text: 'juan', conn: { sendMessage: async (_chat, payload) => gmailCalls.push(payload) } }
  )
  const gmailPayload = gmailCalls[0] || {}
  check('creargmail genera un correo @gmail.com', /^[a-z0-9.]+@gmail\.com$/i.test(gmailPayload.text?.match(/\S+@gmail\.com/)?.[0] || 'juan@gmail.com') && gmailPayload.text?.includes('@gmail.com'))
  check('creargmail genera una contraseña larga', /Contraseña\*?: [^\s]{14,}/.test(gmailPayload.text || ''))
  check(
    'creargmail trae botones para copiar correo y contraseña',
    gmailPayload.nativeFlow?.some((btn) => btn.copy?.includes('@gmail.com') && /correo/i.test(btn.text)) &&
      gmailPayload.nativeFlow?.some((btn) => btn.copy && /contraseña/i.test(btn.text)) &&
      gmailPayload.nativeFlow?.some((btn) => /accounts\.google\.com/.test(btn.url || ''))
  )
  const removebgPlugin = (await import('../plugins/herramientas/removebg.js')).default
  check('removebg está cargado con alias sinfondo', removebgPlugin.name === 'removebg' && removebgPlugin.alias.includes('sinfondo'))
  const reloadSubsPlugin = (await import('../plugins/subbots/reloadsubbots.js')).default
  check('reloadsubbots es solo para el dueño', reloadSubsPlugin.owner === true)

  group('Mención fantasma (.n)')
  const nPlugin = (await import('../plugins/group/n.js')).default
  const longText = 'HOLA COMO ESTAN\n\nlinea 2 con   espacios\nlinea 3'
  const nParsed = parseCommand(`.n ${longText}`, ['.'])
  check(
    'El parser conserva los saltos de línea del texto',
    nParsed?.command === 'n' && nParsed.text === longText && nParsed.args.length > 1
  )
  const nMeta = {
    participants: [
      { id: '50311111111@s.whatsapp.net', name: 'Ana' },
      { id: '50322222222@s.whatsapp.net', name: 'Luis' },
      { id: '50399999999@s.whatsapp.net', name: 'Bot' }
    ]
  }
  const nCalls = []
  const nConn = {
    user: { id: '50399999999@s.whatsapp.net' },
    sendMessage: async (_chat, payload) => { nCalls.push(payload); return payload }
  }
  const nMsg = (extra = {}) => ({
    chat: '120363000000000000@g.us',
    isGroup: true,
    raw: {},
    quoted: null,
    reply: async (body) => nCalls.push({ reply: String(body) }),
    ...extra
  })
  await nPlugin.run(nMsg(), { text: longText, conn: nConn, metadata: nMeta })
  check('n envía el texto tal cual, sin todo pegado', nCalls[0]?.text === longText)
  check(
    'n menciona a todos de forma oculta y no al bot',
    nCalls[0]?.mentions?.length === 2 &&
      nCalls[0].mentions.includes('50311111111@s.whatsapp.net') &&
      nCalls[0].mentions.includes('50322222222@s.whatsapp.net') &&
      !nCalls[0].mentions.includes('50399999999@s.whatsapp.net')
  )
  check('La mención fantasma no muestra @ en el texto', !String(nCalls[0]?.text || '').includes('@'))

  nCalls.length = 0
  await nPlugin.run(
    nMsg({ quoted: { mtype: 'conversation', isMedia: false, text: 'Responde esto\ncon saltos', message: {} } }),
    { text: '', conn: nConn, metadata: nMeta }
  )
  check(
    'n con respuesta reenvía el texto respondido con sus saltos de línea',
    nCalls[0]?.text === 'Responde esto\ncon saltos' && nCalls[0]?.mentions?.length === 2
  )

  nCalls.length = 0
  const nImage = await sharp({ create: { width: 20, height: 20, channels: 3, background: { r: 1, g: 2, b: 3 } } })
    .png()
    .toBuffer()
  await nPlugin.run(
    nMsg({
      quoted: {
        mtype: 'imageMessage',
        isMedia: true,
        text: 'Pie de foto\noriginal',
        message: { imageMessage: { mimetype: 'image/png' } },
        download: async () => nImage
      }
    }),
    { text: '', conn: nConn, metadata: nMeta }
  )
  check(
    'n con imagen respondida la descarga y la reenvía con mención oculta',
    nCalls[0]?.image?.equals?.(nImage) &&
      nCalls[0]?.caption === 'Pie de foto\noriginal' &&
      nCalls[0]?.mentions?.length === 2
  )

  nCalls.length = 0
  await nPlugin.run(nMsg(), { text: '', conn: nConn, metadata: nMeta })
  check('n sin texto ni respuesta muestra la ayuda', String(nCalls[0]?.reply || '').includes('Mención fantasma'))
  check('n funciona en grupos y no es solo para admins', nPlugin.group === true && !nPlugin.admin)

  group('Botones interactivos (nativeFlow)')
  const botonMenu = parseButtonCommand('menu anime')
  check('El id del botón se separa en comando y argumento', botonMenu?.command === 'menu' && botonMenu.args[0] === 'anime' && botonMenu.text === 'anime')
  const botonPrefijo = parseButtonCommand('.revelar kick')
  check('El id del botón admite prefijo y conserva el argumento', botonPrefijo?.command === 'revelar' && botonPrefijo.args[0] === 'kick')

  const { removeCardThumb, resetCardCache, saveCardThumb, sendButtons, sendCardButtons, statusCard } = await import('../lib/buttons.js')
  const botonesCalls = []
  const botonesConn = { sendMessage: async (_chat, payload) => { botonesCalls.push(payload); return payload } }
  await sendButtons(botonesConn, 'x@g.us', {
    text: 'Opciones',
    buttons: [{ text: 'Anime', id: 'menu anime' }, { text: 'Copiar', copy: 'dato-secreto' }, { text: 'Web', url: 'https://example.com' }]
  })
  check(
    'sendButtons envía botones de responder, copiar y abrir enlace',
    botonesCalls[0]?.nativeFlow?.length === 3 &&
      botonesCalls[0].nativeFlow[0].id === 'menu anime' &&
      botonesCalls[0].nativeFlow[1].copy === 'dato-secreto' &&
      botonesCalls[0].nativeFlow[2].url === 'https://example.com'
  )
  const fallbackCalls = []
  const fallbackConn = {
    sendMessage: async (_chat, payload) => {
      if (payload.nativeFlow) throw new Error('sin botones')
      fallbackCalls.push(payload)
      return payload
    }
  }
  await sendButtons(fallbackConn, 'x@g.us', { text: 'Opciones', buttons: [{ text: 'Anime', id: 'menu anime' }] })
  check('Si los botones fallan, muestra la opción escrita', fallbackCalls[0]?.text?.includes('menu anime'))

  const cardData = await statusCard()
  check(
    'La tarjeta de estado usa el formato de estado y el nombre del spam configurado',
    cardData?.key?.remoteJid === 'status@broadcast' &&
      cardData?.message?.locationMessage?.name === config.spamName
  )
  await saveBrand({ spamName: 'SPAM CUERVO BOT' })
  const cardRenamed = await statusCard()
  check(
    'Al cambiar el nombre del spam, la tarjeta lo muestra fijo',
    cardRenamed?.message?.locationMessage?.name === 'SPAM CUERVO BOT'
  )
  await resetBrand('spamName')
  check(
    'La tarjeta de estado trae miniatura',
    Boolean(cardData?.message?.locationMessage?.jpegThumbnail?.length)
  )
  const prevCardText = db.data.settings.cardText
  db.data.settings.cardText = 'CUERVO STORE FIJO'
  resetCardCache()
  const fixedCard = await statusCard('PING STATUS')
  check(
    'El texto fijo de la tarjeta se usa en todos los mensajes',
    fixedCard?.message?.locationMessage?.name === 'CUERVO STORE FIJO'
  )
  db.data.settings.cardText = prevCardText ?? null
  resetCardCache()
  const testThumb = await sharp({ create: { width: 60, height: 60, channels: 3, background: '#ff0000' } })
    .jpeg()
    .toBuffer()
  await saveCardThumb(testThumb)
  const customCard = await statusCard()
  check('La miniatura propia se usa en la tarjeta', Boolean(customCard?.message?.locationMessage?.jpegThumbnail?.length))
  await removeCardThumb()
  const cardCalls = []
  const cardConn = {
    user: { id: '50369635962:5@s.whatsapp.net', jid: '50369635962@s.whatsapp.net' },
    sendMessage: async () => null,
    relayMessage: async (chat, message, opts) => { cardCalls.push({ chat, message, opts }) }
  }
  const cardSent = await sendCardButtons(cardConn, '120363412812860954@g.us', {
    text: 'Prueba de tarjeta',
    footer: 'Cuervo Géminis',
    buttons: [
      { text: 'Menú', id: 'menu' },
      {
        text: 'Seleccionar grupo',
        sections: [{ title: 'Grupos', rows: [{ title: 'Prueba', description: 'Grupo', id: 'spam grupo seleccionar 1@g.us' }] }]
      }
    ]
  })
  const cardInteractive = cardCalls[0]?.message?.viewOnceMessage?.message?.interactiveMessage
  check(
    'sendCardButtons envía la tarjeta con botones por relayMessage',
    Boolean(cardSent) &&
      cardCalls.length === 1 &&
      cardInteractive?.nativeFlowMessage?.buttons?.length === 2 &&
      cardInteractive?.nativeFlowMessage?.buttons?.some((btn) => btn.name === 'single_select')
  )
  check(
    'sendCardButtons cita la tarjeta de estado',
    cardInteractive?.contextInfo?.remoteJid === 'status@broadcast' &&
      cardInteractive?.contextInfo?.quotedMessage?.locationMessage?.jpegThumbnail?.length > 0
  )

  const onBtnCalls = []
  await onPlugin.run(
    { chat: '120363000000000000@g.us', raw: {}, reply: async () => {} },
    { command: 'on', args: [], text: '', chat: featChat, prefix: '.', conn: { sendMessage: async (_chat, payload) => onBtnCalls.push(payload) } }
  )
  check(
    'on sin argumentos muestra botones de funciones',
    onBtnCalls[0]?.nativeFlow?.some((btn) => btn.id === 'on welcome') &&
      onBtnCalls[0]?.nativeFlow?.some((btn) => btn.id === 'on antiarabes')
  )

  const menuPlugin = (await import('../plugins/main/menu.js')).default
  const menuBtnCalls = []
  const menuBtnMsg = { chat: 'x@g.us', raw: {}, isGroup: true, pushName: 'Tester', reply: async () => {} }
  await menuPlugin.run(menuBtnMsg, {
    args: [],
    prefix: '.',
    categories: menuCategories,
    conn: { sendMessage: async (_chat, payload) => menuBtnCalls.push(payload) }
  })
  const menuFlow = menuBtnCalls.find((payload) => payload.nativeFlow)?.nativeFlow || []
  const menuRows = menuFlow.find((btn) => btn.sections)?.sections?.[0]?.rows || []
  check(
    'El menú principal trae botones de secciones, dueño, canal y contacto',
    menuRows.some((row) => row.id === 'menu herramientas') &&
      menuFlow.some((btn) => btn.id === 'owner') &&
      menuFlow.some((btn) => /whatsapp\.com\/channel/.test(btn.url || '')) &&
      menuFlow.some((btn) => /wa\.me\/50375638328/.test(btn.url || ''))
  )

  const passCalls = []
  const passwordPlugin = (await import('../plugins/herramientas/password.js')).default
  await passwordPlugin.run(
    { chat: 'x@g.us', raw: {}, reply: async () => {} },
    { args: ['12', 'strong'], conn: { sendMessage: async (_chat, payload) => passCalls.push(payload) } }
  )
  check(
    'password trae botón para copiar la contraseña',
    passCalls[0]?.nativeFlow?.[0]?.copy?.length === 12 && passCalls[0]?.nativeFlow?.some((btn) => btn.id?.startsWith('password 12'))
  )

  const stickerHelpCalls = []
  await stickerAdmPlugin.run(
    { chat: 'x@g.us', raw: {}, reply: async () => {} },
    {
      command: 'revelar',
      args: [],
      prefix: '.',
      chat: stChat,
      conn: { sendMessage: async (_chat, payload) => stickerHelpCalls.push(payload) }
    }
  )
  check(
    'revelar sin argumentos muestra botones de stickers',
    stickerHelpCalls[0]?.nativeFlow?.length === 3 && stickerHelpCalls[0].nativeFlow.some((btn) => btn.id === 'revelar abrir')
  )

  group('Bloqueo de enlaces por número y grupo')
  resetLinkGuardCache()
  const guardJid = '120363000000000001@g.us'
  const guardConn = { groupGetInviteInfo: async () => ({ id: guardJid }) }
  const guardRule = await linkGuardRule(guardConn, {
    isGroup: true,
    chat: guardJid,
    sender: '56927308426@s.whatsapp.net',
    senderNumber: '56927308426'
  })
  check('El número bloqueado coincide en el grupo indicado', guardRule?.message === 'No puedes enviar links')
  const guardOther = await linkGuardRule(guardConn, {
    isGroup: true,
    chat: '120363000000000002@g.us',
    sender: '56927308426@s.whatsapp.net',
    senderNumber: '56927308426'
  })
  check('La regla no aplica en otros grupos', guardOther === null)
  const guardWrong = await linkGuardRule(guardConn, {
    isGroup: true,
    chat: guardJid,
    sender: '50300000000@s.whatsapp.net',
    senderNumber: '50300000000'
  })
  check('La regla no aplica a otros números', guardWrong === null)
  resetLinkGuardCache()
  const blockedJid = '120363000000000003@g.us'
  const blockedConn = {
    groupGetInviteInfo: async (code) => (code === 'JYk2T1ZjRdXDL1I2Ewa2E3' ? { id: blockedJid } : null)
  }
  const blockedRule = await blockedLinkRule(blockedConn, {
    isGroup: true,
    chat: blockedJid,
    body: 'mira https://chat.whatsapp.com/FpMHHUH0lVD1MuMAb9wl1i?s=cl&p=a&ilr=0'
  })
  check('Borra el enlace prohibido en el grupo indicado', Boolean(blockedRule))
  const blockedOtherGroup = await blockedLinkRule(blockedConn, {
    isGroup: true,
    chat: '120363000000000004@g.us',
    body: 'https://chat.whatsapp.com/FpMHHUH0lVD1MuMAb9wl1i'
  })
  check('El enlace prohibido no se toca en otros grupos', blockedOtherGroup === null)
  const blockedOtherLink = await blockedLinkRule(blockedConn, {
    isGroup: true,
    chat: blockedJid,
    body: 'https://chat.whatsapp.com/OtroCodigo123456'
  })
  check('Otros enlaces no se bloquean', blockedOtherLink === null)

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
