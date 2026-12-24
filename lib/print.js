import chalk from 'chalk'
import config from '../config.js'

const line = '─'.repeat(58)

export const banner = () => {
  const art = [
    ' ███████╗██████╗  ██████╗ ███╗   ██╗ ██████╗ ███████╗██████╗  ██████╗ ██████╗ ',
    ' ██╔════╝██╔══██╗██╔═══██╗████╗  ██║██╔════╝ ██╔════╝██╔══██╗██╔══██╗██╔══██╗',
    ' ███████╗██████╔╝██║   ██║██╔██╗ ██║██║  ███╗█████╗  ██████╔╝██████╔╝██║  ██║',
    ' ╚════██║██╔═══╝ ██║   ██║██║╚██╗██║██║   ██║██╔══╝  ██╔══██╗██╔══██╗██║  ██║',
    ' ███████║██║     ╚██████╔╝██║ ╚████║╚██████╔╝███████╗██████╔╝██████╔╝██████╔╝',
    ' ╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═══╝ ╚═════╝ ╚══════╝╚═════╝ ╚═════╝ ╚═════╝ ',
    '',
    '      🐦‍⬛  F O N D O   D E   B I K I N I   •   B O B   E S P O N J A  ♊      '
  ]
  console.log('')
  art.forEach((row) => console.log(chalk.cyanBright(row)))
  console.log(chalk.gray(line))
  console.log(
    chalk.bold.white(`  ${config.headerEmoji} ${config.botName}`) +
      chalk.gray(`  v${config.version}  `) +
      chalk.magenta('Pairing Code 8 dígitos')
  )
  console.log(chalk.gray(line))
  console.log('')
}

export const log = {
  info: (msg) => console.log(chalk.cyan('ℹ ') + ' ' + msg),
  success: (msg) => console.log(chalk.green('✔ ') + ' ' + msg),
  warn: (msg) => console.log(chalk.yellow('⚠ ') + ' ' + msg),
  error: (msg) => console.log(chalk.red('✖ ') + ' ' + msg),
  step: (msg) => console.log(chalk.blue('➜ ') + ' ' + msg),
  muted: (msg) => console.log(chalk.gray(msg))
}

export const box = (title, lines, color = chalk.cyanBright) => {
  const width = Math.max(title.length + 4, ...lines.map((l) => l.length), 20) + 2
  const top = '╭' + '─'.repeat(width) + '╮'
  const bottom = '╰' + '─'.repeat(width) + '╯'
  console.log(color(top))
  console.log(color('│ ') + chalk.bold.white(title.padEnd(width - 1)) + color('│'))
  console.log(color('├' + '─'.repeat(width) + '┤'))
  for (const item of lines) {
    console.log(color('│ ') + item.padEnd(width - 1) + color('│'))
  }
  console.log(color(bottom))
}

export const pairingCodeBox = (code, number) => {
  const pretty = `${code.slice(0, 4)}-${code.slice(4)}`
  const label = /^\d+$/.test(code) ? `${code.length} dígitos` : `${code.length} caracteres`
  console.log('')
  box('🐦‍⬛ CÓDIGO DE VINCULACIÓN — CUERVO GÉMINIS', [
    ` Número : +${number}`,
    ` Código : ${pretty}   (${label})`,
    '',
    ' Abre WhatsApp > Dispositivos vinculados',
    ' > Vincular con número de teléfono',
    ' e ingresa el código mostrado arriba.'
  ], chalk.magentaBright)
  console.log('')
  console.log(chalk.bold.magenta(`  >>> ${config.botName}: código ${code} <<<`))
  console.log('')
}

export const connectedBox = (name, number) => {
  console.log('')
  box('✅ ♊ BOT CONECTADO — CUERVO GÉMINIS', [
    ` ${config.botName} está en línea`,
    ` Cuenta : ${name || 'desconocido'}`,
    ` Número : ${number || '-'}`,
    ` Prefijos: ${config.prefix.join(' ')}`,
    '',
    ' 🐦‍⬛ Escribe #menu en WhatsApp para empezar.'
  ], chalk.greenBright)
  console.log('')
}

export const disconnectedBox = (reason) => {
  console.log('')
  box('🔌 DESCONECTADO', [` Motivo: ${reason}`], chalk.redBright)
  console.log('')
}
