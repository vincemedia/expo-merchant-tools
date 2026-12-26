#!/usr/bin/env node
// Roughly how much of the app's own copy is still hard-coded English.
//
// Not a parser: a string literal that looks like a sentence a person reads —
// a label/title/placeholder prop, or JSX text. It counts the same way every
// time, which is all the ratchet in __tests__/i18nCoverage.test.ts needs.
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
/** Already on the bundle (src/i18n), or not shown to anyone. */
const DONE = [
  'src/i18n/',
  'src/pay/failureCopy.ts',
  'src/pay/RadioHelpSheet.tsx',
  'src/activity/stuck.ts',
  'src/activity/paymentHelp.ts',
  'src/home/NeedsYou.tsx',
  'app/dev-art.tsx',
  'app/dev-push.tsx',
  'app/logs.tsx',
  'src/e2e/'
]

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const full = path.join(dir, e.name)
    return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) ? [full] : []
  })
}

/** A literal with a space and a letter in it: a sentence, not an id or a class. */
const SENTENCE = /^[A-Z][^<>{}]*[a-z]/

function countFile(file) {
  const src = fs.readFileSync(file, 'utf8')
  // comments out of the way first
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  let n = 0
  for (const m of code.matchAll(/(?:label|title|placeholder|accessibilityLabel|body|hint|text)=["']([^"']+)["']/g))
    if (SENTENCE.test(m[1])) n++
  for (const m of code.matchAll(/>\s*\n?\s*([A-Z][^<>{}\n]{6,})\s*\n?\s*</g)) if (SENTENCE.test(m[1].trim())) n++
  return n
}

const files = ['app', 'src']
  .flatMap(d => walk(path.join(ROOT, d)))
  .map(f => path.relative(ROOT, f))
  .filter(f => !DONE.some(d => f.startsWith(d)))

const byFile = files.map(f => [f, countFile(path.join(ROOT, f))]).filter(([, n]) => n > 0)
const total = byFile.reduce((a, [, n]) => a + n, 0)

module.exports = { total, byFile }

if (require.main === module) {
  byFile.sort((a, b) => b[1] - a[1])
  for (const [f, n] of byFile.slice(0, 25)) console.log(String(n).padStart(4), f)
  console.log(`\n${total} hard-coded strings left, across ${byFile.length} files`)
}
