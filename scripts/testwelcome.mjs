import { initDatabase, db } from '../lib/database.js'
import { handleGroupParticipants } from '../handler.js'

await initDatabase()
const id = '120363412812860954@g.us'
db.chat(id).welcome = true
console.log('welcome before event:', db.chat(id).welcome)

const sent = []
const conn = { sendMessage: async (jid, payload) => { sent.push({jid, payload}); return payload } }
await handleGroupParticipants(conn, { id, participants: ['50369635962@s.whatsapp.net'], action: 'add' })
console.log('sent count:', sent.length)
console.log(JSON.stringify(sent, null, 2))