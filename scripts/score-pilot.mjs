import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const header = readFileSync(new URL('../docs/pilot-sessions.csv', import.meta.url), 'utf8').trim()
export function score(input) {
  const [first, ...lines] = input.trim().split(/\r?\n/)
  if (first !== header || lines.length !== 10) throw Error('Use the original header and ten session rows.')
  const ids = new Set()
  const counts = {
    ios: 0,
    android: 0,
    ai: 0,
    iosAI: 0,
    manual: 0,
    practice: 0,
    correction: 0,
    imported: 0,
    understood: 0,
    unsafe: 0
  }
  const elapsed = (v, limit) => v !== '' && Number(v) <= limit
  lines.forEach((line, i) => {
    const fields = line.split(',').map(s => s.trim())
    const [id, os, route, practice, correction, imported, understood, unsafe] = fields
    if (
      fields.length !== 8 ||
      !/^[1-9]\d?$/.test(id) ||
      ids.has(id) ||
      !['ios', 'android'].includes(os) ||
      !['ai', 'manual'].includes(route) ||
      ![practice, correction, imported].every(v => v === '' || /^[1-9]\d{0,5}$/.test(v)) ||
      !['yes', 'no'].includes(understood) ||
      !/^(0|[1-9]\d*)$/.test(unsafe)
    )
      throw Error('Check the values or duplicate session number on row ' + (i + 2))
    ids.add(id)
    counts[os]++
    counts[route]++
    if (os === 'ios' && route === 'ai') counts.iosAI++
    if (elapsed(practice, 300)) counts.practice++
    if (elapsed(correction, 60)) counts.correction++
    if (elapsed(imported, 600)) counts.imported++
    if (understood === 'yes') counts.understood++
    counts.unsafe += Number(unsafe)
  })
  const pass =
    counts.ios === 5 &&
    counts.ai === 5 &&
    counts.iosAI > 0 &&
    counts.iosAI < 5 &&
    counts.practice >= 9 &&
    counts.correction >= 9 &&
    counts.imported >= 9 &&
    counts.understood === 10 &&
    counts.unsafe === 0
  return { counts, pass }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (!process.argv[2]) throw Error('Pass the path to your private pilot CSV.')
    const { counts, pass } = score(readFileSync(process.argv[2], 'utf8'))
    console.table(counts)
    console.log(
      pass ? 'Owner tasks passed. Check the separate operational gates.' : 'HOLD. Review the owner tasks and cohort.'
    )
    if (!pass) process.exitCode = 1
  } catch (error) {
    console.error(error.message)
    process.exitCode = 2
  }
}
