import { key, serviceUrl } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { z } from 'zod'
const root = z
  .string()
  .max(250)
  .transform(value => {
    const normalized = serviceUrl(value)
    if (normalized !== new URL(normalized).origin) throw Error('Use HTTPS origins without a path.')
    return normalized
  })
const schema = z
  .object({
    network: z.enum(['main', 'test']),
    owner: z.string().transform(key),
    api: root,
    gateway: root
  })
  .strict()
export function ownerCode(data: z.input<typeof schema>) {
  return 'mt-owner-v1:' + JSON.stringify(schema.parse(data))
}
export function readOwnerCode(value: string, chain: 'main' | 'test') {
  let data
  try {
    if (!value.startsWith('mt-owner-v1:') || value.length > 1000) throw Error()
    data = schema.parse(JSON.parse(value.slice('mt-owner-v1:'.length)))
  } catch {
    throw Error('Scan the owner setup code from your shop operator.')
  }
  if (data.network !== chain) throw Error('This setup code is for a different network. Check the app build.')
  return data
}
