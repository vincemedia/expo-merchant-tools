import { z } from 'zod'
import { passportLink, type Passport } from './passport'
const status = z.enum(['pass', 'fail', 'unknown', 'not-applicable'])
const schema = z.object({
  reportVersion: z.literal('1'),
  checkedAt: z.string().datetime({ offset: true }),
  expectedSubject: z.object({ source: z.literal('request-context'), passportId: z.string() }),
  suppliedTip: z
    .object({ txid: z.string().regex(/^[a-f0-9]{64}$/), outputIndex: z.number().int().nonnegative() })
    .nullish(),
  checks: z
    .array(z.object({ name: z.string().max(80), status }))
    .min(1)
    .max(64)
})
const names = {
  subjectBinding: 'Matches this label',
  issuerAuthority: 'Issuer authority',
  actorSignatures: 'Author signatures',
  publisherSignatures: 'Publisher signatures',
  linkage: 'History links',
  inclusion: 'Blockchain inclusion',
  credentialTime: 'Credential dates',
  credentialStatus: 'Credential status'
}
function subject(p: Passport) {
  return passportLink({ ...p, resolver: 'id.gs1.org' })
}
export function readReport(label: Passport, raw: unknown, now = Date.now()) {
  const report = schema.parse(raw)
  const age = now - Date.parse(report.checkedAt)
  if (report.expectedSubject.passportId !== subject(label) || !Number.isFinite(age) || age < -60000 || age > 300000)
    throw Error('Check report subject and time')
  const checks = new Map(report.checks.map(v => [v.name, v.status]))
  if (checks.size !== report.checks.length || !checks.has('subjectBinding')) throw Error('Incomplete report')
  return {
    at: report.checkedAt,
    failed: report.checks.filter(x => x.status === 'fail').length,
    tip: report.suppliedTip,
    results: Object.entries(names).map(([key, title]) => ({ title, status: checks.get(key) ?? 'unknown' }))
  }
}
export async function inspectLabel(label: Passport) {
  const controller = new AbortController(),
    timeout = setTimeout(() => controller.abort(), 9000)
  try {
    const url = 'https://dpp.bsvb.net/api/verify/report?passportId=' + encodeURIComponent(subject(label))
    const response = await fetch(url, {
      signal: controller.signal,
      credentials: 'omit',
      redirect: 'error',
      headers: { Accept: 'application/json' }
    })
    if (!response.ok || response.redirected || Number(response.headers.get('content-length')) > 256000)
      throw Error('Report unavailable')
    const body = await response.text()
    if (body.length > 256000) throw Error('Check report size')
    return readReport(label, JSON.parse(body))
  } finally {
    clearTimeout(timeout)
  }
}
