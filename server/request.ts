import type { IncomingMessage } from 'node:http'

const maxBytes = 150_000

export class BodyTooLarge extends Error {}
function limit(size: number) {
  if (size > maxBytes) throw new BodyTooLarge()
}

// Vercel can supply an already parsed body. Self-hosting supplies byte chunks,
// which can split a UTF-8 character in the middle of a signed product name.
export async function readCommand(req: IncomingMessage & { body?: unknown }) {
  limit(Number(req.headers['content-length']))
  if (req.body !== undefined) {
    if (typeof req.body === 'string' || Buffer.isBuffer(req.body)) {
      limit(Buffer.byteLength(req.body))
      return JSON.parse(req.body.toString())
    }
    limit(Buffer.byteLength(JSON.stringify(req.body)))
    return req.body
  }
  let size = 0
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    const bytes = Buffer.from(chunk)
    size += bytes.length
    limit(size)
    chunks.push(bytes)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}
