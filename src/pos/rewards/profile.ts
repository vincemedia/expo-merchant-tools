import { z } from 'zod'
const text = z
  .string()
  .trim()
  .max(100)
  .regex(/^[^\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]*$/)
const schema = z.strictObject({
  first: text,
  last: text,
  email: text,
  phone: text,
  birth: text,
  address: text,
  newsletter: z.boolean(),
  changed: z.number().int().optional()
})
export type Profile = z.infer<typeof schema>
export const blankProfile: Profile = {
  first: '',
  last: '',
  email: '',
  phone: '',
  birth: '',
  address: '',
  newsletter: false
}
export function validateProfile(data: Profile, previous: Profile, now = Date.now()): Profile {
  const result = schema.safeParse(data)
  if (!result.success) throw Error('Use up to 100 characters per field on a single line.')
  const p = result.data
  if (previous.email && previous.email !== p.email)
    throw Error('To change the email, remove this profile and start again.')
  if ((p.newsletter || p.email) && !z.email().safeParse(p.email).success) throw Error('Enter a valid email address.')
  if (p.phone && !/^\+?[\d ().-]{5,32}$/.test(p.phone)) throw Error('Check the phone number.')
  if (p.birth && (!z.iso.date().safeParse(p.birth) || p.birth > new Date(now).toISOString().slice(0, 10)))
    throw Error('Use a real birth date in YYYY-MM-DD format.')
  return { ...p, changed: p.newsletter !== previous.newsletter ? now : previous.changed }
}
