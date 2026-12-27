import { client } from './db'
import { readFileSync } from 'node:fs'
client
  .unsafe(readFileSync('server/schema.sql', 'utf8'))
  .then(() => client.end())
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
