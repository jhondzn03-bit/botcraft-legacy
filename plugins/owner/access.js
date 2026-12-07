import config from '../../config.js'
import { digitsOf } from '../../lib/functions.js'

const resolveTarget = (m, text) => {
  const mentioned = m.mentionedJid?.[0]
  if (mentioned) return digitsOf(mentioned)
  const quoted = m.quoted?.sender
  if (quoted) return digitsOf(quoted)
  return digitsOf(text)
}

const persist = (db) => {
  db.data.settings.extraOwners = config.owners.map((owner) => String(owner.number))
  db.data.settings.extraMods = [...config.mods]
  db.data.settings.extraPremiums = [...config.premiums]
  db.scheduleSave(1000)
}

const listOf = (db, command) => {
  switch (command) {
    case 'addowner':
    case 'delowner':
      return config.owners.map((owner) => `• +${owner.number} (${owner.name || 'Owner'})`)
    case 'addmod':
    case 'delmod':
      return config.mods.length ? config.mods.map((mod) => `• +${mod}`) : ['• Sin moderadores']
    default:
      return config.premiums.length ? config.premiums.map((premium) => `• +${premium}`) : ['• Sin usuarios premium']
  }
}

export default {
  name: 'owners',
  alias: ['addowner', 'delowner', 'addmod', 'delmod', 'addprem', 'delprem'],
  category: 'owner',
  desc: 'Gestiona propietarios, moderadores y usuarios premium',
  usage: 'owners | addowner 503xxxx | delowner 503xxxx | addmod ... | addprem ...',
  owner: true,
  cooldown: 3,
  async run(m, { command, text, db }) {
    const number = resolveTarget(m, text)

    if (command === 'owners') {
      return m.reply(
        [
          `👑 *EQUIPO DE ${config.botName}*`,
          '',
          '★ *Propietarios:*',
          ...listOf(db, 'addowner'),
          '',
          '🛡️ *Moderadores:*',
          ...listOf(db, 'addmod'),
          '',
          '💎 *Premium:*',
          ...listOf(db, 'addprem')
        ].join('\n')
      )
    }

    if (!number || number.length < 8) {
      return m.reply('✏️ Menciona a un usuario o escribe su número con código de país.\nEjemplo: *#addmod 50375638328*')
    }

    switch (command) {
      case 'addowner':
        if (!config.owners.some((owner) => digitsOf(owner.number) === number)) {
          config.owners.push({ number, name: 'Owner', role: 'owner' })
        }
        break
      case 'delowner':
        if (config.owners.length <= 1) return m.reply('🚫 No puedes eliminar al único propietario.')
        config.owners = config.owners.filter((owner) => digitsOf(owner.number) !== number)
        break
      case 'addmod':
        if (!config.mods.some((mod) => digitsOf(mod) === number)) config.mods.push(number)
        break
      case 'delmod':
        config.mods = config.mods.filter((mod) => digitsOf(mod) !== number)
        break
      case 'addprem':
        if (!config.premiums.some((premium) => digitsOf(premium) === number)) config.premiums.push(number)
        break
      case 'delprem':
        config.premiums = config.premiums.filter((premium) => digitsOf(premium) !== number)
        break
      default:
        break
    }

    persist(db)
    const labels = {
      addowner: 'añadido como propietario',
      delowner: 'eliminado de propietarios',
      addmod: 'añadido como moderador',
      delmod: 'eliminado de moderadores',
      addprem: 'añadido como premium',
      delprem: 'eliminado de premium'
    }
    return m.reply(`✅ +${number} ${labels[command]}.`)
  }
}
