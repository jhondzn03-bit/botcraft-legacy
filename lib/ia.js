/**
 * CUERVO GÉMINIS IA — tutor de Cuervo Géminis.
 *
 * Responde dudas de los alumnos con dos motores:
 *   1. Un modelo externo compatible con OpenAI (AI_API_KEY).
 *   2. Un buscador local en las clases, que funciona sin llave ni Internet.
 *
 * El tutor se activa por chat con `#botcraftia on`.
 */
import config from '../config.js'
import db from './database.js'
import { LESSONS } from './clases.js'
import { progressOf } from './academy.js'

const HISTORY_LIMIT = Math.max(2, Number(config.ai.historyLimit) || 8)
const histories = new Map() // chat -> [{ role, content }]
const lastAnswerAt = new Map() // chat -> timestamp
const diagSentAt = new Map() // chat -> timestamp del último diagnóstico
const DIAG_REPEAT_MS = 30 * 60 * 1000

const STOP_WORDS = new Set([
  'que', 'como', 'para', 'por', 'con', 'una', 'uno', 'los', 'las', 'del', 'este', 'esta',
  'esto', 'hay', 'mis', 'mas', 'pero', 'sus', 'porque', 'cuando', 'donde', 'tengo', 'tiene',
  'hacer', 'hace', 'sale', 'ayuda', 'alguien', 'puede', 'quiero', 'sobre',
  'the', 'and', 'you', 'con', 'sin', 'muy', 'todo', 'nada', 'algo', 'ser', 'estoy'
])

/** Quita tildes y pasa a minúsculas para comparar texto. */
export const normalize = (text = '') =>
  String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ+._/:-]+/g, ' ')
    .trim()

export const tokenize = (text = '') => {
  const words = normalize(text).split(/\s+/)
  const tokens = []
  for (const word of words) {
    const clean = word.replace(/^[.:,;!?]+|[.:,;!?]+$/g, '')
    if (clean.length < 3) continue
    if (STOP_WORDS.has(clean)) continue
    tokens.push(clean)
  }
  return tokens
}

const CHATTER = new Set([
  'hola', 'holaa', 'ola', 'buenas', 'buenos dias', 'buenas tardes', 'buenas noches', 'que tal',
  'que pasa', 'que hubo', 'hey', 'xd', 'jaja', 'jajaja', 'jeje', 'ok', 'okay', 'vale', 'gracias',
  'si', 'no', 'ah', 'eh', 'mmm', 'bien', 'todo bien', 'como estas', 'quien eres', 'test', 'prueba',
  'bueno', 'dale', 'ya', 'hola bot'
])

/** Frases sociales que no piden ayuda: el tutor se queda callado. */
const SOCIAL_CUE =
  /\b(dejame|dejala|dejalo|dejenla|dejenlo|deja de|dejen de|estoy comiendo|esta comiendo|voy a comer|comiendo|comer|comida|almuerzo|cena|desayuno|jajaja|jajaj|jeje|lol|callate|silencio|no molestar|no molestes|acosador|acosando|quien te pregunto|que mrd|wtf)\b/

/** Un saludo o charla corta no necesita respuesta del tutor. */
export const isChatter = (text = '') => {
  const clean = normalize(text)
  if (!clean) return true
  if (CHATTER.has(clean)) return true
  if (SOCIAL_CUE.test(clean)) return true
  const words = clean.split(' ').filter(Boolean)
  return words.length <= 3 && words.every((word) => CHATTER.has(word) || word.length < 3)
}

const ERROR_CUE =
  /(error|no me deja|no funciona|no conecta|no sale|no puedo|falla|se cae|se queda|no abre|no existe|no aparece|undefined|exception|cannot|failed|denied|command not found|eacces|enoent|404)/

/**
 * El mensaje habla del curso o del bot. En los grupos el tutor solo responde
 * a esto, para no contestar la charla normal de los alumnos.
 */
const COURSE_CUE =
  /\b(bot|bots|baileys|npm|node|npx|yarn|termux|git|github|package|json|error|errores|404|eacces|enoent|instalar|instalacion|instale|conectar|conexion|conecta|codigo|qr|sesion|vincular|vinculacion|clase|clases|leccion|carpeta|carpetas|plugins|plugin|comando|comandos|hosting|vps|servidor|servidores|deploy|curso|academia|botcraft|programar|programacion)\b/

export const isCourseTalk = (text = '') => {
  if (!text) return false
  if (reportsError(text)) return true
  if (detectClass(text)) return true
  if (COURSE_CUE.test(normalize(text))) return true
  return rankLessons(text).length > 0
}

/** El mensaje trae un error o un síntoma concreto. */
export const reportsError = (text = '') => ERROR_CUE.test(normalize(text))

/** La duda no trae el error exacto ni el paso donde se quedó. */
export const needsDetails = (text = '') => {
  const tokens = tokenize(text)
  if (tokens.length < 4) return true
  return !reportsError(text)
}

/** Clase que el alumno nombra: "clase 4", "lección 4", "4/16". */
export const detectClass = (text = '') => {
  const clean = normalize(text)
  const match =
    clean.match(/\b(?:clase|leccion|tema|capitulo)\s*(?:n[o0.]*\s*)?(\d{1,2})\b/) ||
    clean.match(/\b(\d{1,2})\s*(?:\/|de)\s*16\b/)
  if (!match) return null
  const number = Number(match[1])
  return number >= 1 && number <= LESSONS.length ? number : null
}

/** Plataforma donde trabaja el alumno. */
export const detectPlatform = (text = '') => {
  const clean = normalize(text)
  if (/\b(termux|android|celular|telefono)\b/.test(clean)) return 'Termux'
  if (/\b(vps|hosting|servidor|ubuntu|debian|linux|pc|laptop|computadora)\b/.test(clean)) return 'PC o VPS'
  return null
}

/** Enlace del grupo de apoyo, si está configurado. */
export const groupUrl = () => String(config.menu?.groupUrl || '').trim()

const compact = (text = '') => String(text).replace(/\s+/g, ' ').trim()

/** Texto plano de una clase, para buscar y para el prompt del modelo. */
export const lessonText = (lesson) => {
  const parts = [lesson.title, lesson.tag, lesson.goal]
  for (const step of lesson.steps || []) {
    parts.push(step.title, ...(step.body || []))
  }
  for (const item of lesson.errors || []) {
    parts.push(item.error, item.fix)
  }
  parts.push(...(lesson.tips || []))
  if (lesson.verify) parts.push(lesson.verify)
  if (lesson.task) parts.push(lesson.task)
  return compact(parts.filter(Boolean).join(' '))
}

const knowledgeCache = new Map()

const knowledgeOf = (lesson) => {
  const cached = knowledgeCache.get(lesson.number)
  if (cached) return cached
  const title = normalize(lesson.title)
  const tag = normalize(lesson.tag || '')
  const rest = normalize(lessonText(lesson))
  const entry = { lesson, title, tag, rest }
  knowledgeCache.set(lesson.number, entry)
  return entry
}

/**
 * Puntúa cada clase con las palabras de la pregunta.
 * El título pesa más que el cuerpo del texto.
 */
/** Escapa los símbolos para usarlos dentro de una expresión regular. */
const escapeRegex = (text = '') => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const rankLessons = (question = '') => {
  const tokens = tokenize(question)
  if (!tokens.length) return []

  return LESSONS.map((lesson) => {
    const entry = knowledgeOf(lesson)
    let score = 0
    for (const token of tokens) {
      if (entry.title.includes(token)) score += 6
      else if (entry.tag.includes(token)) score += 3
      else if (entry.rest.includes(token)) score += 1
      if (!score) continue
      const pattern = new RegExp(`(^|[^a-z0-9])${escapeRegex(token)}([^a-z0-9]|$)`)
      if (pattern.test(entry.rest)) score += 1
    }
    return { lesson, score }
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.lesson.number - b.lesson.number)
}

const firstLines = (text, limit = 220) => {
  const clean = compact(text)
  return clean.length > limit ? `${clean.slice(0, limit - 1)}…` : clean
}

/**
 * Respuesta sin modelo externo: usa el contenido real de las clases.
 */
/**
 * Pregunta solo los datos que faltan. Si el alumno ya dijo su clase o su
 * plataforma, no se lo vuelve a preguntar.
 */
export const diagnosticQuestion = (student = null, asked = {}) => {
  const said = Number(asked.current) || 0
  const stored = Number(student?.current) || 0
  const platform = asked.platform || null
  const lines = ['🧠 *CUERVO GÉMINIS IA* · necesito ver tu caso', '']
  const url = groupUrl()

  if (said) {
    lines.push(`📚 Ya anoté que vas por la *clase ${said} · ${LESSONS[said - 1]?.title || ''}*`)
    lines.push('', 'Mándame solo lo que falta:')
    lines.push('1. *Qué ves en pantalla*: copia el error completo o manda una captura.')
    if (!platform) lines.push('2. *Dónde lo haces*: Termux, PC o hosting.')
  } else if (stored) {
    lines.push(
      `📚 Por tu avance vas por la *clase ${stored} · ${LESSONS[stored - 1]?.title || ''}*.`,
      'Si vas por otra, dímelo.',
      '',
      'Mándame esto:',
      '1. *Qué ves en pantalla*: copia el error completo o manda una captura.'
    )
    if (!platform) lines.push('2. *Dónde lo haces*: Termux, PC o hosting.')
  } else {
    lines.push(
      'Para ayudarte bien, mándame esto:',
      '1. *Qué ves en pantalla*: copia el mensaje de error completo.',
      '2. *En qué clase vas*: por ejemplo "clase 4".',
      '3. *Dónde lo haces*: Termux, PC o hosting.'
    )
  }

  lines.push('', 'Con eso te digo qué pasa y cómo arreglarlo.', '')
  lines.push('_Ejemplo: "clase 6, en Termux, npm install falla con 404"_')
  if (url) lines.push('', `👥 Si prefieres ayuda en vivo: ${url}`)
  return lines.join('\n')
}

/**
 * Explica una clase completa en formato corto de WhatsApp, con sus comandos.
 * Se usa cuando el alumno dice su clase pero todavía no pega un error.
 */
export const lessonAnswer = (number, student = null) => {
  const lesson = LESSONS[Number(number) - 1]
  if (!lesson) return diagnosticQuestion(student)

  const lines = [
    `🧠 *CUERVO GÉMINIS IA* · clase ${lesson.number}`,
    `📖 *${lesson.title}*`,
    lesson.tag ? `_${lesson.tag} · ${lesson.duration}_` : '',
    ''
  ].filter((line) => line !== '')

  if (lesson.goal) lines.push(`🎯 ${firstLines(lesson.goal, 240)}`, '')

  const steps = lesson.steps || []
  if (steps.length) {
    lines.push('*Pasos:*')
    steps.forEach((step, i) => {
      lines.push(`${i + 1}. *${step.title}*`)
      for (const line of step.body || []) {
        const clean = line.trim()
        if (/^`.*`$/.test(clean)) lines.push(`   ${clean}`)
      }
    })
    lines.push('')
  }

  const problem = (lesson.errors || [])[0]
  if (problem?.fix) lines.push(`⚠️ *Si falla:* ${firstLines(problem.fix, 220)}`, '')
  if (lesson.task) lines.push(`📝 *Tarea:* ${firstLines(lesson.task, 200)}`)

  const url = groupUrl()
  if (url) lines.push('', `👥 Dudas en el grupo: ${url}`)
  lines.push('', `📚 Clase completa: *#clase ${lesson.number}*`)
  return lines.join('\n')
}

export const localAnswer = (question = '', student = null) => {
  const ranked = rankLessons(question)
  if (!ranked.length) {
    const ideas = LESSONS.slice(0, 6).map((lesson) => `• *#clase ${lesson.number}* · ${lesson.title}`)
    return [
      diagnosticQuestion(student),
      '',
      'Temas que ya tenemos:',
      ...ideas,
      '',
      '_Escribe *#clase lista* para ver el curso completo._'
    ].join('\n')
  }

  const best = ranked.slice(0, 2)
  const lines = ['🧠 *CUERVO GÉMINIS IA* · respuesta del curso', '']

  best.forEach(({ lesson }, index) => {
    if (index > 0) lines.push('')
    lines.push(`📖 *Clase ${lesson.number} · ${lesson.title}*`)
    if (lesson.goal) lines.push(`🎯 ${firstLines(lesson.goal, 260)}`)

    const steps = (lesson.steps || []).slice(0, 4)
    if (steps.length) {
      lines.push('', '*Pasos:*')
      steps.forEach((step, i) => lines.push(`${i + 1}. ${firstLines(step.title, 120)}`))
    }

    const problem = (lesson.errors || [])[0]
    if (problem?.fix) lines.push('', `⚠️ *Si falla:* ${firstLines(problem.fix, 240)}`)
  })

  lines.push(
    '',
    `📚 Texto completo: *#clase ${best[0].lesson.number}* · video: *#clase ${best[0].lesson.number} video*`
  )
  const url = groupUrl()
  if (url) lines.push('', `👥 Si sigue el problema, escríbelo en el grupo: ${url}`)
  return lines.join('\n')
}

/** Resumen del curso que recibe el modelo externo. */
export const buildKnowledgeBase = (limit = config.ai.maxKnowledgeChars) => {
  const blocks = []
  let used = 0

  for (const lesson of LESSONS) {
    const lines = [`Clase ${lesson.number}: ${lesson.title}${lesson.tag ? ` (${lesson.tag})` : ''}`]
    if (lesson.goal) lines.push(`Objetivo: ${firstLines(lesson.goal, 200)}`)
    const steps = (lesson.steps || []).map((step) => step.title).filter(Boolean)
    if (steps.length) lines.push(`Pasos: ${steps.join(' | ')}`)
    const errors = (lesson.errors || [])
      .slice(0, 2)
      .map((item) => `${firstLines(item.error, 90)} -> ${firstLines(item.fix, 140)}`)
    if (errors.length) lines.push(`Errores: ${errors.join(' ; ')}`)

    const block = lines.join('\n')
    if (used + block.length > limit) break
    blocks.push(block)
    used += block.length + 1
  }

  return blocks.join('\n\n')
}

/**
 * Datos fijos que el modelo no debe inventar: paquete real, instalación y grupo.
 */
export const buildFacts = () => {
  const url = groupUrl()
  return [
    'DATOS FIJOS DEL CURSO (son ciertos, no los cambies):',
    `- El curso tiene ${LESSONS.length} clases y se hace en orden. La clase 4 crea las carpetas plugins, lib, session, data y tmp. La clase 5 crea config.js.`,
    '- La librería del curso es un fork de Baileys cuyo nombre de importación es `yo-soy-yo-baileys`.',
    '- Ese nombre NO está publicado en npm: `npm install yo-soy-yo-baileys` responde 404. No digas que el alumno lo escribió mal.',
    '- Instalación correcta con el fork: `npm install https://github.com/Andresv27728/baileys-beta/archive/adf27e0cc3b7a82938cd4ae4a6eb9232a8e698c0.tar.gz fs-extra`',
    '- Alternativa con el paquete oficial: `npm install baileys`, y en el código `import makeWASocket from "baileys"`.',
    url ? `- Grupo de apoyo para dudas en vivo: ${url}` : '',
    'Si el alumno dice en qué clase va, creele y usa esa clase, aunque la base de datos diga otra.',
    'Si el alumno ya dijo su clase, no vuelvas a pedirla: pide solo el error.'
  ]
    .filter(Boolean)
    .join('\n')
}

export const buildSystemPrompt = (student = null) =>
  [
    'Eres CUERVO GÉMINIS IA, el tutor de la ACADEMIA DE CUERVO GÉMINIS dentro de un bot de WhatsApp de Cuervo Géminis.',
    'Ayudas a estudiantes que están creando su propio bot de WhatsApp con Node.js y Baileys.',
    'Responde en español, claro y corto (máximo 12 líneas), con formato de WhatsApp: *negrita*, _cursiva_ y bloques ``` para código.',
    'Habla con calidez y paciencia, como un profesor que quiere que el alumno aprenda: anímalo, nunca lo regañes ni lo hagas sentir mal por su error.',
    'Empieza con una frase amable corta y luego ve directo al arreglo.',
    'Da pasos concretos y comandos exactos. Si el alumno pega un error, explica la causa probable y el arreglo.',
    'Si el mensaje no trae el error exacto, o no dice dónde lo hace, pide tres datos antes de suponer: qué ve en pantalla, en qué clase va y si usa Termux, PC o hosting.',
    'Cuando falten datos, haz una sola pregunta corta y útil; no des una respuesta larga a ciegas.',
    'Usa solo este temario como base. Si la duda no está en el curso, dilo y da una respuesta general breve.',
    'Nunca inventes rutas, comandos ni archivos que no existan. No pidas contraseñas ni códigos de vinculación.',
    'Si no estás seguro de un comando, dilo y manda al alumno al grupo de apoyo.',
    student?.current
      ? `El alumno va por la clase ${student.current}: ${student.title}.`
      : '',
    '',
    buildFacts(),
    '',
    'TEMARIO:',
    buildKnowledgeBase()
  ]
    .filter((line) => line !== '')
    .join('\n')

const splitLong = (text, size = 3200) => {
  const source = String(text || '').trim()
  if (source.length <= size) return [source]
  const parts = []
  let rest = source
  while (rest.length > size) {
    let cut = rest.lastIndexOf('\n', size)
    if (cut < size * 0.5) cut = rest.lastIndexOf(' ', size)
    if (cut <= 0) cut = size
    parts.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trim()
  }
  if (rest) parts.push(rest)
  return parts
}

const trimAnswer = (text) => {
  const clean = String(text || '').trim()
  if (!clean) return ''
  return clean.length > config.ai.maxAnswerChars
    ? `${clean.slice(0, config.ai.maxAnswerChars - 1).trim()}…`
    : clean
}

/**
 * Pregunta al modelo externo. Devuelve null si no hay llave o si falla.
 */
const providerOf = () => {
  if (config.ai.apiKey) {
    return {
      url: `${config.ai.baseUrl.replace(/\/$/, '')}/chat/completions`,
      model: config.ai.model,
      headers: { Authorization: `Bearer ${config.ai.apiKey}` }
    }
  }
  if (config.ai.free) {
    return { url: config.ai.freeUrl, model: config.ai.freeModel, headers: {} }
  }
  return null
}

export const remoteAnswer = async ({ question, history = [], student = null }) => {
  const provider = providerOf()
  if (!provider) return null

  const body = {
    model: provider.model,
    temperature: 0.4,
    max_tokens: 700,
    messages: [
      { role: 'system', content: buildSystemPrompt(student) },
      ...history.map((item) => ({ role: item.role, content: item.content })),
      { role: 'user', content: String(question).slice(0, 2000) }
    ]
  }

  try {
    const response = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...provider.headers
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(config.ai.timeoutMs)
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`HTTP ${response.status} ${detail.slice(0, 160)}`)
    }

    const data = await response.json()
    const text = data?.choices?.[0]?.message?.content
    if (!text || typeof text !== 'string') throw new Error('respuesta vacía del modelo')
    return text.trim()
  } catch (error) {
    return { error }
  }
}

/** Memoria corta por chat para que el tutor siga el hilo. */
export const remember = (chat, question, answer) => {
  const list = histories.get(chat) || []
  list.push({ role: 'user', content: String(question).slice(0, 1200) })
  list.push({ role: 'assistant', content: String(answer).slice(0, 2000) })
  histories.set(chat, list.slice(-HISTORY_LIMIT))
}

export const forget = (chat) => histories.delete(chat)
export const historyOf = (chat) => histories.get(chat) || []
export const clearAllHistory = () => histories.clear()

/**
 * Genera la respuesta del tutor y devuelve las partes listas para enviar.
 * source: 'modelo' | 'curso'
 */
/**
 * Clase por la que va el alumno. Si el alumno acaba de decir su clase, esa
 * manda sobre lo que tenga guardado la academia.
 */
export const studentInfo = (jid, override = {}) => {
  let progress = null
  try {
    progress = progressOf(jid)
  } catch {
    progress = null
  }

  // Solo se usa el avance guardado si el alumno ya empezó; si no, la clase
  // es desconocida y el tutor la pregunta en vez de suponer la 1.
  const started = (progress?.done?.length || 0) + (progress?.seen?.length || 0) > 0
  const stored = started ? progress?.pending?.[0] || progress?.total : null
  const number = Number(override.current) || stored || null
  if (!number) return null
  const lesson = LESSONS[number - 1]
  return {
    current: number,
    title: lesson?.title || `Clase ${number}`,
    done: progress?.done?.length || 0,
    total: progress?.total || LESSONS.length,
    fromStudent: Boolean(Number(override.current))
  }
}

/** Última clase que el alumno nombró en esta charla. */
const classFromHistory = (chat) => {
  const list = historyOf(chat)
  for (let i = list.length - 1; i >= 0; i -= 1) {
    if (list[i].role !== 'user') continue
    const number = detectClass(list[i].content)
    if (number) return number
  }
  return null
}

export const answerQuestion = async ({ chat, question, jid = null }) => {
  const direct = detectClass(question)
  const platform = detectPlatform(question)
  const requested = direct || classFromHistory(chat)
  const student = studentInfo(jid, { current: direct })

  // El alumno ya dijo su clase: se le explica esa clase, no se repite la pregunta.
  if (requested && !reportsError(question)) {
    const text = lessonAnswer(requested, student)
    remember(chat, question, text)
    return { source: 'clase', parts: splitLong(text) }
  }

  // Faltan datos: pide pantalla, clase y plataforma antes de suponer.
  // Si ya lo pidió hace poco en este chat, no repite la misma pregunta.
  if (needsDetails(question)) {
    const lastDiag = diagSentAt.get(chat) || 0
    if (Date.now() - lastDiag < DIAG_REPEAT_MS) {
      return { source: 'diagnóstico', parts: [] }
    }
    diagSentAt.set(chat, Date.now())
    return {
      source: 'diagnóstico',
      parts: splitLong(diagnosticQuestion(student, { current: requested, platform }))
    }
  }

  const history = historyOf(chat)
  const remote = await remoteAnswer({ question, history, student })

  if (remote?.error) {
    return {
      source: 'curso',
      note: `No pude usar el modelo (${remote.error.message}). Respondo con el curso.`,
      parts: splitLong(localAnswer(question, student))
    }
  }

  if (typeof remote === 'string' && remote) {
    remember(chat, question, remote)
    return { source: 'modelo', parts: splitLong(trimAnswer(remote)) }
  }

  const local = localAnswer(question, student)
  remember(chat, question, local)
  return { source: 'curso', parts: splitLong(local) }
}

/** Espera mínima entre respuestas del tutor en el mismo chat. */
export const cooldownLeft = (chat) => {
  const last = lastAnswerAt.get(chat) || 0
  const left = config.ai.cooldownMs - (Date.now() - last)
  return left > 0 ? Math.ceil(left / 1000) : 0
}

export const markAnswered = (chat) => lastAnswerAt.set(chat, Date.now())

/* ── Activación por chat ─────────────────────────────────────────── */

export const iaTarget = (m) => (m.isGroup ? db.chat(m.chat) : db.user(m.sender))

export const isIaOn = (m) => Boolean(iaTarget(m)?.ia)

export const setIa = (m, value) => {
  const target = iaTarget(m)
  target.ia = Boolean(value)
  db.scheduleSave(1000)
  return target.ia
}

/** Cynara (Snowsita): el tutor siempre le responde, aunque el chat no tenga IA activa. */
const ALWAYS_ANSWER = new Set(['56971357971', '652851847270'])

export const isCynara = (m) => {
  const ids = [m?.senderNumber, m?.sender, m?.participant]
    .map((value) => String(value || '').replace(/\D/g, ''))
    .filter(Boolean)
  return ids.some((id) => ALWAYS_ANSWER.has(id))
}

/** Un mensaje merece respuesta del tutor. */
export const shouldAnswer = (m, { allowCynara = true } = {}) => {
  if (!m || m.fromMe || !m.body) return false
  if (allowCynara && isCynara(m)) return String(m.body).trim().length > 0
  return Boolean(
    String(m.body).trim().length >= 4 &&
      !isChatter(m.body) &&
      tokenize(m.body).length >= 1 &&
      (!m.isGroup || isCourseTalk(m.body)) &&
      isIaOn(m)
  )
}

/* ── Visión: leer capturas de pantalla ─────────────────────────── */

const visionProvider = () => {
  if (config.ai.visionKey) {
    return {
      url: `${config.ai.visionUrl.replace(/\/$/, '')}/chat/completions`,
      model: config.ai.visionModel,
      headers: { Authorization: `Bearer ${config.ai.visionKey}` }
    }
  }
  if (config.ai.apiKey) return providerOf()
  return null
}

export const visionEnabled = () => Boolean(visionProvider())

const VISION_PROMPT = () =>
  [
    'Eres CUERVO GÉMINIS IA, tutor de un curso para crear bots de WhatsApp con Node.js y Baileys en Cuervo Géminis.',
    'El alumno manda una captura de pantalla de su error.',
    'Lee la captura y responde en español, corto (máximo 12 líneas):',
    '1. El error exacto que ves, en una línea.',
    '2. La causa más probable.',
    '3. Los pasos o comandos para arreglarlo, con ``` para código.',
    'Si la imagen no muestra un error, di qué ves y pide una captura del mensaje rojo o de la consola.',
    'Usa el temario como base. No inventes rutas ni comandos.',
    '',
    buildFacts(),
    '',
    'TEMARIO:',
    buildKnowledgeBase(5000)
  ].join('\n')

const compressImage = async (buffer) => {
  const sharp = (await import('sharp')).default
  return sharp(buffer)
    .rotate()
    .resize({ width: 1400, height: 1400, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82 })
    .toBuffer()
}

const NO_VISION_TEXT = (student) =>
  [
    '📷 *CUERVO GÉMINIS IA* · todavía no puedo leer imágenes',
    '',
    student?.current ? `📚 Vas por la *clase ${student.current} · ${student.title}*` : '',
    'Para analizar capturas hace falta una llave de visión. Es gratis: el dueño la saca en Google AI Studio y la guarda como *AI_VISION_API_KEY*.',
    '',
    'Mientras tanto, mándame el error escrito:',
    '1. *Qué ves en pantalla*: copia el texto del error.',
    '2. *En qué clase vas*.',
    '3. *Dónde lo haces*: Termux, PC o hosting.',
    '',
    '_Ejemplo: "clase 7, en Termux, npm start: ENOENT package.json"_',
    groupUrl() ? `\n👥 Grupo de apoyo: ${groupUrl()}` : ''
  ]
    .filter(Boolean)
    .join('\n')

/**
 * Analiza una captura con el modelo de visión.
 * Sin llave devuelve un aviso para pedir el error escrito.
 */
export const analyzeScreenshot = async ({ buffer, mimetype = 'image/jpeg', caption = '', jid = null }) => {
  const student = studentInfo(jid)
  const provider = visionProvider()

  if (!provider) return { source: 'sin-visión', parts: splitLong(NO_VISION_TEXT(student)) }

  if (!buffer?.length) throw new Error('La imagen llegó vacía')
  if (buffer.length > config.ai.visionMaxMb * 1024 * 1024) {
    throw new Error(`La captura pesa más de ${config.ai.visionMaxMb} MB`)
  }

  const image = await compressImage(buffer)
  const hint = caption ? `El alumno escribió: "${caption.slice(0, 300)}"` : 'El alumno no escribió texto.'

  const response = await fetch(provider.url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...provider.headers },
    body: JSON.stringify({
      model: provider.model,
      temperature: 0.3,
      max_tokens: 700,
      messages: [
        { role: 'system', content: VISION_PROMPT() },
        {
          role: 'user',
          content: [
            { type: 'text', text: `${hint}\nLee la captura y dime el error y cómo arreglarlo.` },
            { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image.toString('base64')}` } }
          ]
        }
      ]
    }),
    signal: AbortSignal.timeout(config.ai.timeoutMs)
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`visión HTTP ${response.status} ${detail.slice(0, 140)}`)
  }

  const data = await response.json()
  const text = data?.choices?.[0]?.message?.content
  if (!text || typeof text !== 'string') throw new Error('el modelo de visión no respondió')

  remember(`img:${jid || 'chat'}`, caption || 'captura de error', text)
  return { source: 'visión', parts: splitLong(trimAnswer(text)) }
}

export const iaStatus = () => ({
  mode: config.ai.apiKey ? 'modelo propio' : config.ai.free ? 'modelo gratis' : 'curso',
  model: config.ai.apiKey ? config.ai.model : config.ai.free ? config.ai.freeModel : 'buscador del curso',
  baseUrl: config.ai.apiKey ? config.ai.baseUrl : config.ai.free ? config.ai.freeUrl : null,
  vision: visionEnabled() ? config.ai.visionModel : null,
  chats: histories.size
})
