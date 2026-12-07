import { displayName, randomInt } from '../../lib/functions.js'

/**
 * Sorteo rápido: toma los participantes del grupo, elige uno al azar y
 * lo felicita con un mensaje de la lista. Sin inscripción ni subcomandos.
 */
const MENSAJES = [
  '*@%u ¡Felicidades! Eres el ganador del sorteo.*\n*¡Disfruta de tu premio 🥳!*',
  '*@%u ¡Enhorabuena! Has sido seleccionado como el ganador del sorteo. ¡Bien hecho! 🎉*',
  '*@%u ¡La suerte te sonríe! Has sido seleccionado como el ganador del sorteo.*\n*¡Aprovecha al máximo tu premio! 🍨*',
  '*@%u ¡No te lo vas a creer! Eres el ganador del sorteo. ¡Parece que la suerte te ha sonreído!* 😯',
  '*@%u ¡Lo lograste! Eres el ganador del sorteo. ¡No te rindas, sigue participando y quién sabe, tal vez ganes de nuevo!* 😊',
  '*@%u ¡Ganaste! Eres el afortunado ganador del sorteo. 🏆*',
  '*@%u ¡Enhorabuena! Has sido seleccionado como el ganador del sorteo. ¡No te preocupes, no te vamos a pedir que devuelvas el premio! 🎊*'
]

const elegir = (lista, conn) => {
  const candidatos = lista.filter((jid) => jid && !jid.startsWith('status@'))
  // El bot no se sortea a sí mismo: siempre ganaría una cuenta sin gracia.
  const humanos = candidatos.filter((jid) => jid !== conn.user?.id)
  return humanos.length ? humanos : candidatos
}

export default {
  name: 'sorteo',
  alias: ['sortear'],
  category: 'fun',
  desc: 'Sortea un miembro al azar del grupo',
  usage: 'sorteo',
  group: true,
  cooldown: 4,
  async run(m, { conn, metadata }) {
    const participantes = (metadata?.participants || []).map((participant) => participant.id)
    const candidatos = elegir(participantes, conn)

    if (!candidatos.length) {
      return m.reply('❌ No pude leer los miembros del grupo para sortear.')
    }

    const ganador = candidatos[randomInt(0, candidatos.length)]
    const segundo = candidatos.length > 1
      ? candidatos.filter((jid) => jid !== ganador)[randomInt(0, candidatos.length - 1)]
      : ganador

    const texto = MENSAJES[randomInt(0, MENSAJES.length)].replace(
      '%u',
      displayName(ganador, metadata)
    )

    return conn.sendMessage(
      m.chat,
      { text: texto, mentions: [ganador, segundo] },
      { quoted: m.raw }
    )
  }
}
