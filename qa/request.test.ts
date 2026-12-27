import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import type { IncomingMessage } from 'node:http'
import { BodyTooLarge, readCommand } from '../server/request'

test('store uses the same byte limit for parsed, raw and streamed requests', async () => {
  const request = (chunks: Buffer[], body?: unknown) =>
    Object.assign(Readable.from(chunks), { headers: {}, body }) as unknown as IncomingMessage
  const data = { text: 'Euro café €' }
  const bytes = Buffer.from(JSON.stringify(data))
  const split = bytes.indexOf('é') + 1
  assert.deepEqual(await readCommand(request([bytes.subarray(0, split), bytes.subarray(split)])), data)
  for (const body of [data, bytes, bytes.toString()]) assert.deepEqual(await readCommand(request([], body)), data)
  const large = { text: '€'.repeat(51000) }
  const raw = JSON.stringify(large)
  for (const body of [large, raw, Buffer.from(raw)]) await assert.rejects(readCommand(request([], body)), BodyTooLarge)
  await assert.rejects(readCommand(request([Buffer.from(raw)])), BodyTooLarge)
})
