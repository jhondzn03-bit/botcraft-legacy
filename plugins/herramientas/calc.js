import config from '../../config.js'

const FUNCTIONS = {
  sqrt: Math.sqrt,
  abs: Math.abs,
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  log: Math.log10,
  ln: Math.log,
  round: Math.round,
  floor: Math.floor,
  ceil: Math.ceil
}

export const evaluate = (expression = '') => {
  const input = String(expression).replace(/\s+/g, '').replace(/,/g, '.')
  if (!input || !/^[0-9+\-*/%^().a-z]+$/i.test(input)) throw new Error('La expresión contiene caracteres no permitidos.')
  let index = 0

  const peek = () => input[index]
  const next = () => input[index++]

  const parsePrimary = () => {
    if (peek() === '(') {
      next()
      const value = parseExpression()
      if (peek() !== ')') throw new Error('Falta un paréntesis de cierre.')
      next()
      return value
    }
    if (/[a-z]/i.test(peek() || '')) {
      let name = ''
      while (/[a-z]/i.test(peek() || '')) name += next()
      const lower = name.toLowerCase()
      if (lower === 'pi') return Math.PI
      if (lower === 'e') return Math.E
      if (!FUNCTIONS[lower]) throw new Error(`Función desconocida: ${name}`)
      if (peek() !== '(') throw new Error(`La función ${name} necesita paréntesis.`)
      next()
      const argument = parseExpression()
      if (peek() !== ')') throw new Error('Falta un paréntesis de cierre.')
      next()
      return FUNCTIONS[lower](argument)
    }
    let number = ''
    while (/[0-9.]/.test(peek() || '')) number += next()
    if (!number) throw new Error('Expresión inválida.')
    const value = Number(number)
    if (!Number.isFinite(value)) throw new Error('Número inválido.')
    return value
  }

  const parsePower = () => {
    const base = parsePrimary()
    if (peek() === '^') {
      next()
      return base ** parsePower()
    }
    return base
  }

  const parseTerm = () => {
    let value = parsePower()
    while (peek() === '*' || peek() === '/' || peek() === '%') {
      const operator = next()
      const right = parsePower()
      if (operator === '*') value *= right
      if (operator === '/') {
        if (right === 0) throw new Error('No se puede dividir entre cero.')
        value /= right
      }
      if (operator === '%') value %= right
    }
    return value
  }

  const parseExpression = () => {
    let value = parseTerm()
    while (peek() === '+' || peek() === '-') {
      const operator = next()
      const right = parseTerm()
      value = operator === '+' ? value + right : value - right
    }
    return value
  }

  const result = parseExpression()
  if (index < input.length) throw new Error(`Símbolo inesperado: "${input[index]}"`)
  return result
}

export default {
  name: 'calc',
  alias: ['calculadora', 'math', 'cal'],
  category: 'herramientas',
  desc: 'Calcula operaciones matemáticas de forma segura',
  usage: 'calc 2+2 | calc sqrt(16)*3',
  cooldown: 2,
  async run(m, { text }) {
    if (!text) return m.reply('🧮 Escribe la operación.\nEjemplo: *#calc (12+8)*3/2*')
    try {
      const result = evaluate(text)
      return m.reply(`🧮 *${config.botName}* — Calculadora\n\n\`${text}\`\n= *${Number(result.toFixed(10))}*`)
    } catch (error) {
      return m.reply(`❌ ${error.message}`)
    }
  }
}
