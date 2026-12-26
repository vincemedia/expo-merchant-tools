/** @jest-environment node */
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')
const nb = require('../scripts/native-binaries.cjs')

const SCRIPT = path.join(__dirname, '..', 'scripts', 'native-binaries.cjs')
const created = []

function makeTree() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nb-'))
  created.push(root)
  nb.ROOTS.forEach((r, i) => {
    const base = path.join(root, r)
    fs.mkdirSync(path.join(base, 'ios-arm64'), { recursive: true })
    fs.writeFileSync(path.join(base, 'Info.plist'), 'plist-' + i)
    fs.writeFileSync(path.join(base, 'ios-arm64', 'lib.a'), 'binary-' + i)
    fs.writeFileSync(path.join(base, 'ios-arm64', 'Headers.h'), 'header-' + i)
  })
  return root
}

function recorded(root) {
  return nb.formatManifest(nb.recordTree(root))
}

afterAll(() => {
  created.forEach(d => fs.rmSync(d, { recursive: true, force: true }))
})

describe('native-binaries', () => {
  test('recordTree then verifyTree is ok', () => {
    const root = makeTree()
    const res = nb.verifyTree(root, recorded(root))
    expect(res.problems).toEqual([])
    expect(res.ok).toBe(true)
  })

  test('recordTree is sorted and uses root-relative / paths', () => {
    const root = makeTree()
    const paths = nb.recordTree(root).map(e => e.path)
    expect(paths).toEqual([...paths].sort())
    expect(paths).toContain(nb.ROOTS[0] + '/ios-arm64/lib.a')
    expect(paths.every(p => !p.includes('\\'))).toBe(true)
  })

  test('formatManifest output parses back to the same entries', () => {
    const root = makeTree()
    const entries = nb.recordTree(root)
    const text = nb.formatManifest(entries)
    const map = nb.parseManifest(text)
    expect(map.size).toBe(entries.length)
    entries.forEach(e => expect(map.get(e.path)).toBe(e.hash))
    expect(entries[0].hash).toMatch(/^[0-9a-f]{64}$/)
  })

  test('a changed byte in one file fails and names it', () => {
    const root = makeTree()
    const text = recorded(root)
    const file = path.join(root, nb.ROOTS[1], 'ios-arm64', 'lib.a')
    fs.writeFileSync(file, 'binary-X')
    const res = nb.verifyTree(root, text)
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes('changed') && p.includes(nb.ROOTS[1] + '/ios-arm64/lib.a'))).toBe(true)
  })

  test('a new file that is not listed fails (unlisted)', () => {
    const root = makeTree()
    const text = recorded(root)
    fs.writeFileSync(path.join(root, nb.ROOTS[0], 'extra.bin'), 'x')
    const res = nb.verifyTree(root, text)
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes('unlisted') && p.includes('extra.bin'))).toBe(true)
  })

  test('a listed file that was removed fails (missing)', () => {
    const root = makeTree()
    const text = recorded(root)
    fs.rmSync(path.join(root, nb.ROOTS[0], 'Info.plist'))
    const res = nb.verifyTree(root, text)
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes('missing') && p.includes('Info.plist'))).toBe(true)
  })

  test('a missing root fails', () => {
    const root = makeTree()
    const text = recorded(root)
    fs.rmSync(path.join(root, nb.ROOTS[1]), { recursive: true })
    const res = nb.verifyTree(root, text)
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes(nb.ROOTS[1]))).toBe(true)
  })

  test('an empty manifest fails', () => {
    const root = makeTree()
    const res = nb.verifyTree(root, '')
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes('no manifest entries'))).toBe(true)
    const headerOnly = fs.readFileSync(path.join(__dirname, '..', 'scripts', 'native-binaries.sha256'), 'utf8')
    expect(nb.verifyTree(root, headerOnly).ok).toBe(false)
  })

  test('a manifest with entries for only one root fails the other root', () => {
    const root = makeTree()
    const entries = nb.recordTree(root).filter(e => e.path.startsWith(nb.ROOTS[0] + '/'))
    const res = nb.verifyTree(root, nb.formatManifest(entries))
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => p.includes('no manifest entries') && p.includes(nb.ROOTS[1]))).toBe(true)
  })

  test('.DS_Store is ignored', () => {
    const root = makeTree()
    const text = recorded(root)
    fs.writeFileSync(path.join(root, nb.ROOTS[0], '.DS_Store'), 'junk')
    fs.writeFileSync(path.join(root, nb.ROOTS[0], 'ios-arm64', '.DS_Store'), 'junk')
    expect(nb.listFiles(path.join(root, nb.ROOTS[0])).some(p => p.includes('.DS_Store'))).toBe(false)
    expect(nb.verifyTree(root, text).ok).toBe(true)
  })

  test('a symlink fails', () => {
    const root = makeTree()
    const text = recorded(root)
    fs.symlinkSync(path.join(root, nb.ROOTS[0], 'Info.plist'), path.join(root, nb.ROOTS[0], 'link'))
    expect(() => nb.listFiles(path.join(root, nb.ROOTS[0]))).toThrow(/symlink/i)
    const res = nb.verifyTree(root, text)
    expect(res.ok).toBe(false)
    expect(res.problems.some(p => /symlink/i.test(p))).toBe(true)
  })

  test('parseManifest rejects a malformed line and a duplicate path', () => {
    const h = 'a'.repeat(64)
    expect(() => nb.parseManifest('nothex  file')).toThrow()
    expect(() => nb.parseManifest(h + ' one-space')).toThrow()
    expect(() => nb.parseManifest(h + '  ')).toThrow()
    expect(() => nb.parseManifest(h + '  a\n' + 'b'.repeat(64) + '  a\n')).toThrow(/duplicate/i)
    const ok = nb.parseManifest('# c\n\n' + h + '  a/b\n')
    expect(ok.get('a/b')).toBe(h)
  })

  test('a hash line with upper-case hex is rejected', () => {
    expect(() => nb.parseManifest('A'.repeat(64) + '  file')).toThrow()
  })

  test('hashFile returns lower-case hex sha256', () => {
    const root = makeTree()
    const f = path.join(root, 'h.txt')
    fs.writeFileSync(f, 'abc')
    expect(nb.hashFile(f)).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })
})

describe('native-binaries CLI', () => {
  const run = (root, cmd) => spawnSync(process.execPath, [SCRIPT, cmd, '--root', root], { encoding: 'utf8' })
  const manifestPath = root => path.join(root, 'scripts', 'native-binaries.sha256')

  test('check exits 0 with a recorded fixture', () => {
    const root = makeTree()
    fs.mkdirSync(path.join(root, 'scripts'))
    fs.writeFileSync(manifestPath(root), recorded(root))
    const r = run(root, 'check')
    expect(r.status).toBe(0)
    expect(r.stdout).toMatch(/native binaries: ok \(6 files\)/)
  })

  test('check exits 1 with a changed file', () => {
    const root = makeTree()
    fs.mkdirSync(path.join(root, 'scripts'))
    fs.writeFileSync(manifestPath(root), recorded(root))
    fs.writeFileSync(path.join(root, nb.ROOTS[0], 'Info.plist'), 'tampered')
    const r = run(root, 'check')
    expect(r.status).toBe(1)
    expect(r.stdout).toContain('NOT ok')
    expect(r.stdout).toContain('Info.plist')
  })

  test('check exits 1 when the manifest file is absent', () => {
    const root = makeTree()
    const r = run(root, 'check')
    expect(r.status).toBe(1)
    expect(r.stdout).toContain('NOT ok')
  })

  test('update writes a manifest that the following check accepts', () => {
    const root = makeTree()
    fs.mkdirSync(path.join(root, 'scripts'))
    const u = run(root, 'update')
    expect(u.status).toBe(0)
    expect(fs.existsSync(manifestPath(root))).toBe(true)
    expect(run(root, 'check').status).toBe(0)
  })

  test('update on a root with a missing xcframework exits 1 and writes nothing', () => {
    const root = makeTree()
    fs.mkdirSync(path.join(root, 'scripts'))
    fs.rmSync(path.join(root, nb.ROOTS[1]), { recursive: true })
    const u = run(root, 'update')
    expect(u.status).toBe(1)
    expect(fs.existsSync(manifestPath(root))).toBe(false)
  })
})

describe('release scripts', () => {
  const scripts = require('../package.json').scripts
  test('release:ios runs the check first, then the toolbox version check', () => {
    expect(scripts['release:ios'].startsWith('npm run native:check && ')).toBe(true)
    const rest = scripts['release:ios'].slice('npm run native:check && '.length)
    expect(rest).toContain('eas build')
    const guard = 'node scripts/check-toolbox-version.cjs declared && '
    expect(rest.startsWith(guard)).toBe(true)
    expect(rest.slice(guard.length).startsWith('DIR=')).toBe(true)
  })
  test('release:android checks the toolbox version first', () => {
    const guard = 'node scripts/check-toolbox-version.cjs declared && '
    expect(scripts['release:android'].startsWith(guard)).toBe(true)
    expect(scripts['release:android'].slice(guard.length).startsWith('DIR=')).toBe(true)
  })
  test('release:local contains release:ios; check and update scripts exist', () => {
    expect(scripts['release:local']).toContain('release:ios')
    expect(scripts['native:check']).toBe('node scripts/native-binaries.cjs check')
    expect(scripts['native:update']).toBe('node scripts/native-binaries.cjs update')
    expect(scripts['release:android']).not.toContain('native:check')
  })
})
