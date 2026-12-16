import { db } from './database.js'
import { LESSONS } from './clases.js'
import { truncate } from './functions.js'

const keyOf = (jid) => String(jid || '').split('@')[0].split(':')[0]

const numberText = (jid) => keyOf(jid)

/**
 * Registro académico de un usuario (se crea al primer uso).
 */
export const ensureAcademy = (jid, name = '') => {
  const user = db.user(jid)
  if (name && !user.name) user.name = name
  if (!user.academy) user.academy = { lessons: {}, note: '', updatedAt: Date.now() }
  if (!user.academy.lessons) user.academy.lessons = {}
  return user.academy
}

export const getAcademy = (jid) => db.data?.users?.[keyOf(jid)]?.academy || null

/**
 * Marca que el alumno abrió una clase (aún no significa que cumplió).
 */
export const markSeen = (jid, number, name = '') => {
  if (!jid || !getLessonSafe(number)) return null
  const academy = ensureAcademy(jid, name)
  const key = String(number)
  const record = academy.lessons[key] || {}
  record.seenAt = Date.now()
  record.seenCount = (record.seenCount || 0) + 1
  academy.lessons[key] = record
  academy.updatedAt = Date.now()
  db.scheduleSave()
  return record
}

const getLessonSafe = (number) => LESSONS[Number(number) - 1] || null

/**
 * Anota si el alumno cumplió la clase (lo hace el profesor/owner).
 */
export const setCompliance = (jid, number, { done = true, by = '', note = '' } = {}) => {
  if (!jid || !getLessonSafe(number)) return null
  const academy = ensureAcademy(jid)
  const key = String(number)
  const record = academy.lessons[key] || {}
  record.doneAt = done ? Date.now() : null
  record.by = done ? by || '' : null
  if (note) record.note = truncate(note, 120)
  academy.lessons[key] = record
  academy.updatedAt = Date.now()
  db.scheduleSave()
  return record
}

export const setNote = (jid, note = '') => {
  if (!jid) return null
  const academy = ensureAcademy(jid)
  academy.note = truncate(note, 160)
  academy.updatedAt = Date.now()
  db.scheduleSave()
  return academy
}

export const progressOf = (jid) => {
  const academy = getAcademy(jid)
  const records = academy?.lessons || {}
  const done = []
  const seen = []
  const pending = []

  for (const lesson of LESSONS) {
    const record = records[String(lesson.number)]
    if (record?.doneAt) done.push(lesson.number)
    else if (record?.seenAt) seen.push(lesson.number)
    else pending.push(lesson.number)
  }

  return {
    done,
    seen,
    pending,
    total: LESSONS.length,
    percent: Math.round((done.length / LESSONS.length) * 100),
    academy
  }
}

/**
 * Lista de alumnos con actividad, ordenada por cumplimiento.
 */
export const listStudents = () => {
  const users = db.data?.users || {}
  return Object.entries(users)
    .filter(([, user]) => user?.academy?.updatedAt)
    .map(([id, user]) => {
      const progress = progressOf(`${id}@s.whatsapp.net`)
      const lessons = user.academy.lessons || {}
      const last = Object.entries(lessons)
        .map(([lesson, record]) => ({
          lesson: Number(lesson),
          at: Math.max(record?.doneAt || 0, record?.seenAt || 0)
        }))
        .sort((a, b) => b.at - a.at)[0]
      return {
        id,
        name: user.name || id,
        note: user.academy.note || '',
        done: progress.done.length,
        seen: progress.seen.length,
        total: progress.total,
        percent: progress.percent,
        lastLesson: last?.lesson || null,
        updatedAt: user.academy.updatedAt
      }
    })
    .sort((a, b) => b.done - a.done || b.updatedAt - a.updatedAt)
}

export const bar = (done, total = LESSONS.length, size = 10) => {
  const filled = total ? Math.round((done / total) * size) : 0
  return `${'█'.repeat(filled)}${'░'.repeat(Math.max(0, size - filled))}`
}

export const lessonLabel = (number) => {
  const lesson = LESSONS[Number(number) - 1]
  return lesson ? `Clase ${lesson.number} · ${lesson.title}` : `Clase ${number}`
}

export const canGrade = ({ isOwner = false, isAdmin = false } = {}) => Boolean(isOwner || isAdmin)

export const studentName = (jid, fallback = '') => {
  const user = db.data?.users?.[keyOf(jid)]
  return user?.name || fallback || numberText(jid)
}

export { keyOf as academyKey }
