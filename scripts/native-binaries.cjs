'use strict'
// Records and checks the SHA-256 of every file in the two prebuilt signing-library xcframeworks.
// The checker fails closed: an empty manifest, a missing, extra, changed or symlinked file all fail.
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

const ROOTS = [
  'packages/react-native-engine-native/ios/EngineNative.xcframework',
  'packages/react-native-secp-native/ios/SecpNative.xcframework'
]

const MANIFEST_NAME = 'native-binaries.sha256'
const HEADER = [
  '# SHA-256 of every file in the two prebuilt xcframeworks (see scripts/native-binaries.cjs).',
  '# One line per file: "<sha256>  <path relative to the repo root>". Sorted by path.',
  '# Record on the release Mac, from the build the release will use:  npm run native:update',
  '# Check (release:ios runs it first):                               npm run native:check',
  '# An empty list fails the check on purpose.'
]

function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

function listFiles(dirAbs) {
  const out = []
  const walk = (abs, rel) => {
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      if (entry.name === '.DS_Store') continue
      const childRel = rel ? rel + '/' + entry.name : entry.name
      if (entry.isSymbolicLink()) throw new Error('symlink found: ' + childRel)
      if (entry.isDirectory()) walk(path.join(abs, entry.name), childRel)
      else if (entry.isFile()) out.push(childRel)
    }
  }
  walk(dirAbs, '')
  return out.sort(compare)
}

function hashFile(fileAbs) {
  return crypto.createHash('sha256').update(fs.readFileSync(fileAbs)).digest('hex')
}

function recordTree(rootAbs, roots = ROOTS) {
  const entries = []
  for (const root of roots) {
    const base = path.join(rootAbs, root)
    for (const rel of listFiles(base)) {
      entries.push({ hash: hashFile(path.join(base, rel)), path: root + '/' + rel })
    }
  }
  return entries.sort((a, b) => compare(a.path, b.path))
}

function formatManifest(entries) {
  return HEADER.join('\n') + '\n' + entries.map(e => e.hash + '  ' + e.path + '\n').join('')
}

function parseManifest(text) {
  const map = new Map()
  text.split(/\r?\n/).forEach((line, i) => {
    if (line.trim() === '' || line.startsWith('#')) return
    const m = /^([0-9a-f]{64}) {2}(\S.*)$/.exec(line)
    if (!m) throw new Error('malformed manifest line ' + (i + 1))
    if (map.has(m[2])) throw new Error('duplicate path in manifest: ' + m[2])
    map.set(m[2], m[1])
  })
  return map
}

function isDir(abs) {
  try {
    const st = fs.lstatSync(abs)
    return st.isDirectory()
  } catch {
    return false
  }
}

function verifyTree(rootAbs, manifestText, roots = ROOTS) {
  const problems = []
  let manifest
  try {
    manifest = parseManifest(manifestText)
  } catch (e) {
    return { ok: false, problems: ['manifest: ' + e.message] }
  }
  for (const p of manifest.keys()) {
    if (!roots.some(r => p.startsWith(r + '/'))) problems.push('not under a known root: ' + p)
  }
  for (const root of roots) {
    const base = path.join(rootAbs, root)
    const listed = [...manifest.keys()].filter(p => p.startsWith(root + '/'))
    if (listed.length === 0) problems.push('no manifest entries for ' + root)
    if (!isDir(base)) {
      problems.push('missing root directory: ' + root)
      continue
    }
    let files
    try {
      files = listFiles(base)
    } catch (e) {
      problems.push(e.message + ' (in ' + root + ')')
      continue
    }
    const onDisk = new Set(files.map(f => root + '/' + f))
    for (const p of onDisk) {
      if (!manifest.has(p)) problems.push('unlisted: ' + p)
      else if (hashFile(path.join(rootAbs, p)) !== manifest.get(p)) problems.push('changed: ' + p)
    }
    for (const p of listed) {
      if (!onDisk.has(p)) problems.push('missing: ' + p)
    }
  }
  return { ok: problems.length === 0, problems }
}

function main(argv) {
  const cmd = argv[0]
  let root = path.resolve(__dirname, '..')
  const ri = argv.indexOf('--root')
  if (ri !== -1) {
    if (!argv[ri + 1]) {
      console.error('--root needs a directory')
      return 1
    }
    root = path.resolve(argv[ri + 1])
  }
  const manifestPath = path.join(root, 'scripts', MANIFEST_NAME)
  if (cmd === 'check') {
    let text
    try {
      text = fs.readFileSync(manifestPath, 'utf8')
    } catch {
      console.log('manifest not readable: ' + manifestPath)
      console.log('native binaries: NOT ok')
      return 1
    }
    const res = verifyTree(root, text)
    if (!res.ok) {
      res.problems.forEach(p => console.log(p))
      console.log('native binaries: NOT ok')
      return 1
    }
    console.log('native binaries: ok (' + parseManifest(text).size + ' files)')
    return 0
  }
  if (cmd === 'update') {
    let entries
    try {
      for (const r of ROOTS) {
        if (!isDir(path.join(root, r))) throw new Error('missing root directory: ' + r)
      }
      entries = recordTree(root)
      for (const r of ROOTS) {
        if (!entries.some(e => e.path.startsWith(r + '/'))) throw new Error('no files in ' + r)
      }
    } catch (e) {
      console.error('native binaries: not updated. ' + e.message)
      return 1
    }
    fs.writeFileSync(manifestPath, formatManifest(entries))
    console.log('native binaries: wrote ' + entries.length + ' entries to ' + manifestPath)
    return 0
  }
  console.error('usage: node scripts/native-binaries.cjs check|update [--root <dir>]')
  return 1
}

module.exports = { ROOTS, listFiles, hashFile, recordTree, formatManifest, parseManifest, verifyTree }

if (require.main === module) process.exitCode = main(process.argv.slice(2))
