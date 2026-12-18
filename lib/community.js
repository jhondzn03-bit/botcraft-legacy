import config from '../config.js'

export const DESCRIPTION_LIMIT = 512

const line = (...parts) => parts.join('\n')

/**
 * Descripción de la comunidad de programación: explica que aquí se aprende a
 * crear el bot desde cero y cómo usar la academia.
 */
export const buildCommunityDescription = (prefix = config.prefix[0] || '.') =>
  line(
    `${config.botEmoji} ${config.botName} · Comunidad de programación`,
    '',
    'Aquí aprendes a crear tu bot de WhatsApp desde cero: Termux, Node.js, Baileys, comandos, menú y VPS. No es solo usar el bot: es entender cómo se hace.',
    '',
    `📚 Curso completo (16 clases): ${prefix}clase`,
    `📖 Temario: ${prefix}clase lista`,
    `🧰 Todos los comandos: ${prefix}menucat`,
    `🎓 Tu avance: ${prefix}progreso`,
    `📝 Profesor: ${prefix}anotar @alumno 4 cumple`,
    '',
    'Reglas: respeto, sin spam, sin enlaces ajenos y dudas con contexto y código.',
    'Bienvenido al taller 🔧'
  ).slice(0, DESCRIPTION_LIMIT)

/**
 * Descripción corta para grupos de alumnos que siguen el curso.
 */
export const buildStudentsDescription = (prefix = config.prefix[0] || '.') =>
  line(
    `🎓 ${config.botName} · Academia`,
    '',
    'Curso para crear tu bot de WhatsApp desde cero: Termux, Node.js, Baileys y VPS.',
    '',
    `${prefix}clase → clase del día`,
    `${prefix}clase lista → temario de 16 clases`,
    `${prefix}progreso → tu avance`,
    `${prefix}alumnos → panel del profesor`,
    '',
    'Entrega la tarea de cada clase para que quede anotada.'
  ).slice(0, DESCRIPTION_LIMIT)

export const DESCRIPTION_PRESETS = {
  comunidad: buildCommunityDescription,
  programacion: buildCommunityDescription,
  academia: buildStudentsDescription,
  alumnos: buildStudentsDescription
}

export const DESCRIPTION_HELP = (prefix = config.prefix[0] || '.') =>
  [
    '📝 *DESCRIPCIÓN DEL GRUPO*',
    '',
    `▸ *${prefix}desc* → ver la actual`,
    `▸ *${prefix}desc <texto>* → cambiarla`,
    `▸ *${prefix}desc comunidad* → descripción de la comunidad de programación`,
    `▸ *${prefix}desc academia* → descripción del grupo de alumnos`,
    '',
    'El bot debe ser administrador del grupo.'
  ].join('\n')
