import config from '../config.js'
import { COURSE } from './academia-course.js'

const BOX = '━'.repeat(27)
const THIN = '─'.repeat(26)

export const LESSONS = COURSE.map((lesson, index) => ({ ...lesson, number: index + 1 }))

export const totalLessons = LESSONS.length

const dayNumber = (date = new Date()) => Math.floor(date.getTime() / 86400000)

export const lessonIndexForDate = (date = new Date()) => {
  const index = dayNumber(date) % LESSONS.length
  return index < 0 ? index + LESSONS.length : index
}

export const getTodayLesson = (date = new Date()) => {
  const index = lessonIndexForDate(date)
  return { index, number: index + 1, total: LESSONS.length, lesson: LESSONS[index] }
}

export const getLesson = (number) => {
  const index = Number(number) - 1
  if (!Number.isInteger(index) || index < 0 || index >= LESSONS.length) return null
  return { index, number: index + 1, total: LESSONS.length, lesson: LESSONS[index] }
}

const dayName = (date = new Date()) =>
  ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][date.getDay()]

const rule = (title) => `╭─〔 ${title} 〕${'─'.repeat(Math.max(2, 22 - title.length))}`
const boxed = (lines) => [`╰${THIN}`, ...lines.map((line) => `│ ${line}`)]

export const buildLessonHeader = ({ number, total }, date = new Date()) => [
  `╭${BOX}╮`,
  '┃ 🐦‍⬛ *ACADEMIA DE CUERVO GÉMINIS*',
  `┃ 📚 Clase ${number}/${total} · ${dayName(date)}`,
  `┃ ${config.botEmoji} Curso: crea tu bot desde Cuervo Géminis`,
  `╰${BOX}╯`
]

export const buildLessonMessage = ({ index = getTodayLesson(), date = new Date() } = {}) => {
  const { number, total, lesson } = index
  const head = [
    ...buildLessonHeader({ number, total }, date),
    '',
    `*${lesson.title}*`,
    lesson.tag ? `_${lesson.tag} · ${lesson.level} · ${lesson.duration}_` : ''
  ]

  const goal = lesson.goal ? ['🎯 *OBJETIVO*', lesson.goal, ''] : []

  const requirements = lesson.requirements?.length
    ? [rule('📋 NECESITAS'), ...boxed(lesson.requirements), '']
    : []

  const steps = []
  ;(lesson.steps || []).forEach((step, i) => {
    steps.push(`*${i + 1}. ${step.title}*`, ...step.body, '')
  })

  const tips = lesson.tips?.length ? [rule('💡 CONSEJOS'), ...boxed(lesson.tips), ''] : []

  const errors = lesson.errors?.length
    ? [
        rule('⚠️ ERRORES COMUNES'),
        ...boxed(
          lesson.errors.flatMap(({ problem, fix }) => [`▸ ${problem}`, `   ↳ ${fix}`])
        ),
        ''
      ]
    : []

  const verify = lesson.verify?.length ? [rule('✅ COMPRUEBA'), ...boxed(lesson.verify), ''] : []

  return [
    ...head,
    '',
    ...goal,
    ...requirements,
    rule('🛠️ PASOS'),
    '╰' + THIN,
    '',
    ...steps,
    ...tips,
    ...errors,
    ...verify,
    rule('📝 TAREA'),
    ...boxed(String(lesson.task || '').split('\n')),
    '',
    `${config.headerEmoji} *${config.botName}* • 🐦‍⬛ Cuervo Géminis · #clase ${number} video para el tutorial`
  ]
    .filter((line) => line !== undefined)
    .join('\n')
}

/**
 * Divide la clase en mensajes de tamaño cómodo para WhatsApp.
 */
export const buildLessonMessages = (options = {}) => {
  const full = buildLessonMessage(options)
  const CHUNK = 3800
  if (full.length <= CHUNK) return [full]

  const lines = full.split('\n')
  const parts = []
  let current = ''
  for (const line of lines) {
    if ((current + line).length > CHUNK) {
      parts.push(current.trimEnd())
      current = ''
    }
    current += `${line}\n`
  }
  if (current.trim()) parts.push(current.trimEnd())
  return parts.map((part, i) => (i ? `_(continúa ${i + 1}/${parts.length})_\n\n${part}` : part))
}

export const buildLessonList = () =>
  [
    `╭${BOX}╮`,
    `┃ 🐦‍⬛ *ACADEMIA DE CUERVO GÉMINIS*`,
    `┃ 📚 Curso: crea tu bot desde Cuervo Géminis`,
    `╰${BOX}╯`,
    '',
    ...LESSONS.map(
      (lesson, index) =>
        `${String(index + 1).padStart(2, '0')}. *${lesson.title}*${lesson.tag ? `\n    _${lesson.tag} · ${lesson.duration}_` : ''}`
    ),
    '',
    '▸ *#clase* → clase de hoy',
    '▸ *#clase 4* → clase concreta',
    '▸ *#clase 4 video* → video de esa clase',
    '▸ *#progreso* → tu avance en el curso',
    '▸ *#alumnos* → panel del profesor',
    '▸ *#anotar @alumno 4 cumple* → registrar cumplimiento'
  ].join('\n')
