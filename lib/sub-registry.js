/**
 * Registro de sockets de subbots conectados, para tareas que corren aparte
 * del handler (por ejemplo el programador de SPAM SPARKY).
 */
const subs = new Map()

export const registerSub = (number, sock) => {
  subs.set(String(number), sock)
}

export const unregisterSub = (number) => {
  subs.delete(String(number))
}

export const clearSubs = () => {
  subs.clear()
}

export const listSubSockets = () => [...subs.entries()].filter(([, sock]) => Boolean(sock?.user?.id))
