#!/usr/bin/env node
/**
 * CUERVO GÉMINIS BOT 🌑 (Cuervo Géminis) — Punto de entrada
 * Uso:
 *   node index.js
 *   node index.js --pairing 50375638328
 *   node index.js --qr
 *   node index.js --reset
 */
import { startBot } from './main.js'
import { log } from './lib/print.js'

startBot(process.argv.slice(2)).catch((error) => {
  log.error(`Fallo al iniciar CUERVO GÉMINIS BOT 🌑: ${error.stack || error.message}`)
  process.exit(1)
})
