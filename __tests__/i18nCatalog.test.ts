// Every language holds the app's own words to the same bar as the English.
//
// src/i18n/en.ts is the source; src/i18n/locales/<code>.ts are the others. A
// key a language lacks renders English; a placeholder it drops renders a
// sentence with a hole in it; a plural form it lacks renders the wrong
// grammar. None of that would show in a test of the English, so it is here.
import fs from 'fs'
import path from 'path'
import { en } from '../src/i18n/en'
import { BUNDLES } from '../src/i18n/locales'

/** The toolbox's `supportedLanguages`: the app can only ever be shown in these. */
const LANGUAGES = ['es', 'zh', 'hi', 'fr', 'ar', 'pt', 'bn', 'ru', 'id', 'ja', 'pl', 'de', 'is']

type Table = Record<string, unknown>
const flatten = (node: unknown, prefix = ''): [string, string][] =>
  typeof node === 'string'
    ? [[prefix, node]]
    : Object.entries(node as Table).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k))

const english = new Map(flatten(en))
const PLURAL = /_(zero|one|two|few|many|other)$/
/** A plural group is a base with `_one` and `_other` in English. */
const pluralBases = [...english.keys()]
  .filter(k => k.endsWith('_other') && english.has(k.replace(/_other$/, '_one')))
  .map(k => k.replace(/_other$/, ''))
const plainKeys = [...english.keys()].filter(k => !pluralBases.some(b => PLURAL.test(k) && k.replace(PLURAL, '') === b))

const placeholders = (s: string) => [...s.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]).sort()
const tags = (s: string) => [...s.matchAll(/<\/?(\w+)>/g)].map(m => m[0]).sort()

describe('the English table', () => {
  it('has only strings: an object reaching a screen would read [object Object]', () => {
    expect([...english].filter(([, v]) => typeof v !== 'string').map(([k]) => k)).toEqual([])
  })

  it('names every key the code reads', () => {
    const missing: string[] = []
    const walk = (dir: string): string[] =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
        const full = path.join(dir, e.name)
        return e.isDirectory() ? walk(full) : /\.tsx?$/.test(e.name) ? [full] : []
      })
    const root = path.join(__dirname, '..')
    for (const file of [...walk(path.join(root, 'app')), ...walk(path.join(root, 'src'))]) {
      const src = fs.readFileSync(file, 'utf8')
      // appT('a.b'), t('a.b'), rich('a.b', …): a literal key, not a template
      for (const m of src.matchAll(/\b(?:appT|englishT|t|tr|at|rich)\(\s*'([a-zA-Z][\w]*(?:\.[\w]+)+)'/g)) {
        const key = m[1]
        if (english.has(key) || english.has(`${key}_other`)) continue
        missing.push(`${path.relative(root, file)}: ${key}`)
      }
    }
    expect(missing).toEqual([])
  })
})

describe.each(LANGUAGES)('%s', code => {
  const table = BUNDLES[code]
  const forms = new Intl.PluralRules(code).resolvedOptions().pluralCategories as string[]
  const mine = new Map(table ? flatten(table) : [])

  it('is shipped', () => {
    expect(table).toBeDefined()
  })

  it('has every English key, and nothing else', () => {
    const required = [...plainKeys, ...pluralBases.flatMap(b => forms.map(f => `${b}_${f}`))]
    const allowed = new Set([
      ...plainKeys,
      ...pluralBases.flatMap(b => ['zero', 'one', 'two', 'few', 'many', 'other'].map(f => `${b}_${f}`))
    ])
    expect(required.filter(k => !mine.has(k))).toEqual([])
    expect([...mine.keys()].filter(k => !allowed.has(k))).toEqual([])
  })

  it('keeps every placeholder and tag', () => {
    const drift: string[] = []
    for (const [key, value] of mine) {
      const source = english.get(key) ?? english.get(key.replace(PLURAL, '_other'))
      if (source === undefined) continue
      // a plural form may drop {{count}} where the language says "one" in words
      const want = placeholders(source).filter(p => !(p === 'count' && PLURAL.test(key)))
      const have = placeholders(value)
      // …and may add it, where English says "1" and the language's `one` form also covers 21
      const extra = have.filter(p => !placeholders(source).includes(p) && !(p === 'count' && PLURAL.test(key)))
      if (want.some(p => !have.includes(p)) || extra.length) drift.push(key)
      if (tags(value).join() !== tags(source).join()) drift.push(`${key} (tags)`)
    }
    expect(drift).toEqual([])
  })

  it('is not empty anywhere', () => {
    expect([...mine].filter(([, v]) => !v.trim()).map(([k]) => k)).toEqual([])
  })
})
