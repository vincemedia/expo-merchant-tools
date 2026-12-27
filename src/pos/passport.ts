import { z } from 'zod'

// The supported GS1 Digital Link subset is deliberately small. A label
// identifies a product for checkout. It is never a payment or authenticity proof.
const resolvers = ['dpp.bsvb.net', 'dpp.bsvblockchain.tech', 'dpp-proof.bsvb.net', 'id.gs1.org'] as const
export function gtin(value: string) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(value)) return
  const digits = value.padStart(14, '0')
  const sum = [...digits].reduce((n, d, i) => n + Number(d) * (i % 2 ? 1 : 3), 0)
  if (sum % 10 === 0 && digits !== '00000000000000') return digits
}
export const passport = z
  .object({
    gtin: z
      .string()
      .length(14)
      .refine(v => !!gtin(v)),
    serial: z
      .string()
      .regex(/^[A-Za-z0-9!"%&'()*+,.:;<=>?_\/-]{1,20}$/)
      .refine(s => s !== '.' && s !== '..')
      .optional(),
    resolver: z.enum(resolvers)
  })
  .strict()
export type Passport = z.infer<typeof passport>

export function looksLikeLink(value: string) {
  return /^(?:[a-z][a-z0-9+.-]*:|\/?01\/)/i.test(value.trim())
}
export function readLabel(value: string): Passport {
  const raw = value.trim()
  const invalid = new Error('Use a supported GS1 or BSV product link with a valid GTIN.')
  if (raw.length > 1024 || /[\s\\\x00-\x1f\x7f]/.test(raw)) throw invalid
  // Match the literal path before URL normalisation. Ignore tracking parameters.
  const path = raw.split(/[?#]/, 1)[0]
  const parts = /^(?:https:\/\/([a-z0-9.-]+)\/(?:passport\/)?|\/?)01\/(\d{14})(?:\/21\/([^/]+))?\/?$/i.exec(path)
  if (!parts) throw invalid
  try {
    return passport.parse({
      gtin: parts[2],
      serial: parts[3] ? decodeURIComponent(parts[3]) : undefined,
      resolver: parts[1]?.toLowerCase() ?? 'id.gs1.org'
    })
  } catch {
    throw invalid
  }
}
export function passportLink(p: Passport) {
  return 'https://' + p.resolver + '/01/' + p.gtin + (p.serial ? '/21/' + encodeURIComponent(p.serial) : '')
}
export function verificationLink(p: Passport) {
  return 'https://dpp.bsvb.net/verify?link=' + encodeURIComponent(passportLink(p))
}
export function unitKey(p?: Passport) {
  return p?.serial ? p.gtin + '/' + p.serial : undefined
}
export function catalogueCode(value: string) {
  const code = value.trim()
  return looksLikeLink(code) ? readLabel(code).gtin : code
}
export function sameBarcode(a: string, b: string) {
  return !!a && !!b && (a === b || (!!gtin(a) && gtin(a) === gtin(b)))
}
