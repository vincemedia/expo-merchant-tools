/**
 * @jest-environment node
 */
/**
 * The App Group holds the Safari bridge's queue and nothing else: no SQLite or wallet database, no secret.
 * Wallet storage stays in the app's own container (Documents, expo-sqlite's default directory, the Keychain
 * under the host group), so a second process with the group entitlement (the extension) cannot read it.
 * Only the kit's native code opens the group container, under bridge/, with the layout of the kit's spec 6.4.
 */
const fs = require('fs')
const path = require('path')

const appDir = path.resolve(__dirname, '..')
const kitDir = path.join(appDir, 'node_modules', '@bsv', 'expo-safari-wallet-bridge')
const GROUP = 'group.org.bsvblockchain.wallet'

// the directories under <AppGroup>/bridge/ (spec 6.4); the layout lives in the kit's Layout.swift
const QUEUE_LAYOUT = ['tmp', 'ids', 'pending', 'accepted', 'claimed', 'withdrawn', 'results', 'events', 'meta', 'stage']
const DB_NAMES = /\.(db|sqlite3?|sqlite-wal|sqlite-shm|db-wal|db-shm)\b|sqlite|SQLiteDatabase|openDatabase/i

const walk = (dir, skip = () => false) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name)
    if (skip(full)) return []
    return entry.isDirectory() ? walk(full, skip) : [full]
  })
const sources = (dir, ext) =>
  walk(dir, f =>
    /\/(node_modules|\.build|Tests)(\/|$)/.test(path.relative(dir, f) ? '/' + path.relative(dir, f) : '')
  ).filter(f => ext.test(f))

describe('the App Group contains only the bridge queue', () => {
  test('the kit’s queue layout is exactly the spec 6.4 directories', () => {
    const layout = fs.readFileSync(
      path.join(kitDir, 'swift/BsvBridgeQueue/Sources/BsvBridgeQueue/Layout.swift'),
      'utf8'
    )
    const dirs = /enum Dir: String, CaseIterable \{\s*case ([^\n]+)/.exec(layout)
    expect(dirs).not.toBeNull()
    expect(dirs[1].split(',').map(s => s.trim())).toEqual(QUEUE_LAYOUT)
  })

  test('the kit’s native code names no database, SQLite or wallet file', () => {
    const files = [...sources(path.join(kitDir, 'swift'), /\.swift$/), ...sources(path.join(kitDir, 'ios'), /\.swift$/)]
    expect(files.length).toBeGreaterThan(5)
    for (const file of files) expect([file, fs.readFileSync(file, 'utf8').match(DB_NAMES)]).toEqual([file, null])
  })

  test('only the kit opens the group container, and only below bridge/', () => {
    const module = fs.readFileSync(path.join(kitDir, 'ios/BsvBridgeModule.swift'), 'utf8')
    expect(module).toMatch(/containerURL\(forSecurityApplicationGroupIdentifier: config\.appGroup\)/)
    expect(module).toMatch(/appendingPathComponent\("bridge"/)
    // the host's own code never touches the group (it would have to name it or ask for the container)
    const hostFiles = [
      ...sources(path.join(appDir, 'src'), /\.tsx?$/),
      ...sources(path.join(appDir, 'app'), /\.tsx?$/),
      ...sources(path.join(appDir, 'plugins'), /\.js$/)
    ]
    for (const file of hostFiles) {
      const text = fs.readFileSync(file, 'utf8')
      expect([
        file,
        text.match(/group\.org\.bsvblockchain|containerURL|forSecurityApplicationGroupIdentifier|sharedContainer/i)
      ]).toEqual([file, null])
    }
  })

  test('the wallet database lives outside the group: expo-sqlite is opened without a shared directory', () => {
    const hostFiles = [...sources(path.join(appDir, 'src'), /\.tsx?$/), ...sources(path.join(appDir, 'app'), /\.tsx?$/)]
    const config = fs.readFileSync(path.join(appDir, 'app.config.js'), 'utf8')
    // the expo-sqlite config plugin is listed bare (no iOS shared-directory option)
    expect(config).toMatch(/'expo-sqlite',/)
    expect(config).not.toMatch(/expo-sqlite['"],\s*\{/)
    for (const file of hostFiles) {
      expect([file, fs.readFileSync(file, 'utf8').match(/openDatabase(Async|Sync)?\([^)]*directory/)]).toEqual([
        file,
        null
      ])
    }
  })

  // After `expo prebuild` (ios/ is generated and git-ignored): no entitlement, Info.plist or project file
  // pairs the group with a database name. Skipped when ios/ has not been generated.
  const ios = path.join(appDir, 'ios')
  const generated = fs.existsSync(ios)
  ;(generated ? test : test.skip)('no generated iOS group reference names a database file', () => {
    const files = walk(ios, f => /\/Pods\/|\/build\/|\/DerivedData\//.test(f)).filter(f =>
      /\.(entitlements|plist|pbxproj)$/.test(f)
    )
    expect(files.length).toBeGreaterThan(0)
    for (const file of files) {
      const lines = fs.readFileSync(file, 'utf8').split('\n')
      lines.forEach((line, i) => {
        if (!line.includes(GROUP)) return
        const near = lines.slice(Math.max(0, i - 2), i + 3).join('\n')
        expect([file, i, near.match(DB_NAMES)]).toEqual([file, i, null])
      })
    }
  })
})
