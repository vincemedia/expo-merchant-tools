// The app needs @bsv/expo-wallet-toolbox 2.1.2 or newer. If this test fails, run:  npm ci
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { atLeast, parse, run } = require('../scripts/check-toolbox-version.cjs') as {
  parse: (s: string) => number[] | null
  atLeast: (s: string) => boolean
  run: (mode: string, root: string) => { ok: boolean; message: string }
}
import fs from 'fs'
import os from 'os'
import path from 'path'

describe('the version rule', () => {
  test('parses plain and ranged versions, and refuses the rest', () => {
    expect(parse('0.25.0')).toEqual([0, 25, 0])
    expect(parse('^0.25.1')).toEqual([0, 25, 1])
    expect(parse('~1.0.0')).toEqual([1, 0, 0])
    expect(parse('0.25.0-beta.1')).toEqual([0, 25, 0])
    expect(parse('file:.superpowers/vendor/x.tgz')).toBeNull()
    expect(parse('latest')).toBeNull()
  })

  test('2.1.2 and newer pass, older fails', () => {
    for (const v of ['2.1.2', '2.1.3', '2.2.0', '3.0.0', '^2.1.2']) expect(atLeast(v)).toBe(true)
    for (const v of ['2.1.1', '^2.1.0', '2.0.0', '^2.0.0', '2.0.99', '1.0.0', '^1.0.0', '1.1.0', '1.99.99', '0.30.0', '^0.30.1', '0.31.0', '0.29.0', '^0.29.1', '0.28.0', '0.27.0', '^0.27.1', '0.26.0', '^0.26.1', '0.25.1', '0.25.99', '^0.25.1', 'latest', 'file:x.tgz']) expect(atLeast(v)).toBe(false)
  })
})

describe('the two modes', () => {
  const project = (declared: string, installed: string) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tb-'))
    fs.writeFileSync(
      path.join(root, 'package.json'),
      JSON.stringify({ dependencies: { '@bsv/expo-wallet-toolbox': declared } })
    )
    const dir = path.join(root, 'node_modules/@bsv/expo-wallet-toolbox')
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ version: installed }))
    return root
  }

  test('installed: 2.1.2 passes, 2.0.0 fails with the fix to run', () => {
    expect(run('installed', project('2.0.0', '2.1.2')).ok).toBe(true)
    const bad = run('installed', project('2.0.0', '2.0.0'))
    expect(bad.ok).toBe(false)
    expect(bad.message).toContain('npm ci')
  })

  test('declared: only a package.json that asks for 2.1.2 or newer passes', () => {
    expect(run('declared', project('2.0.0', '2.1.2')).ok).toBe(false)
    expect(run('declared', project('2.1.2', '2.1.2')).ok).toBe(true)
  })
})

describe('this checkout', () => {
  test('has the toolbox 2.1.2 or newer installed', () => {
    const result = run('installed', path.join(__dirname, '..'))
    expect(result.message).toContain('toolbox')
    expect(result.ok).toBe(true)
  })
})
