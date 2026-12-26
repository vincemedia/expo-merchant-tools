// A pref set in the first moments of a launch, before the stored prefs are
// read, is kept (src/state/prefs.ts). The read used to put the stored values
// over it, and the next write saved that: Home's "connect to the internet"
// stayed up on a phone that was online, because chainReady was set and lost
// on every launch.
import fs from 'fs'
import path from 'path'

const KEY = 'bitcoinsv.prefs.v1'
type PrefsModule = typeof import('../src/state/prefs')
type Storage = { clear(): Promise<void>; setItem(k: string, v: string): Promise<void>; getItem(k: string): Promise<string | null> }

let disk: Storage

/** The module as a launch finds it: the read under way, not yet answered. */
async function launch(stored: object | null): Promise<PrefsModule> {
  // a new module registry, so the storage is read from it too: prefs must get this same one
  jest.resetModules()
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mod = require('@react-native-async-storage/async-storage')
  disk = (mod.default ?? mod) as Storage
  await disk.clear()
  if (stored) await disk.setItem(KEY, JSON.stringify(stored))
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('../src/state/prefs') as PrefsModule
}

/** Past the read, and the write that waits for it. */
const settle = async () => {
  for (let i = 0; i < 5; i++) await new Promise(r => setTimeout(r, 0))
}
const onDisk = async () => JSON.parse((await disk.getItem(KEY)) ?? '{}')

test('a pref set before the read is kept, in memory and on disk, with what was stored', async () => {
  const prefs = await launch({ onboarded: true, tourDone: true })
  // an upgraded wallet: nothing stored for chainReady, so it reads false
  expect(prefs.getPrefs().chainReady).toBe(false)
  prefs.setPref('chainReady', true)
  await settle()
  expect(prefs.getPrefs().chainReady).toBe(true)
  expect(prefs.getPrefs().onboarded).toBe(true)
  expect(await onDisk()).toMatchObject({ chainReady: true, onboarded: true, tourDone: true })
})

test('a count made before the read is added to the stored one, and the rest of its object stays', async () => {
  const stored = { lastAskedAt: '2026-11-01T00:00:00.000Z', lovedAt: '2026-11-01T00:00:00.000Z', paymentsSent: 7, appOpens: 4 }
  const prefs = await launch({ feedback: stored })
  prefs.updatePref('feedback', f => ({ ...f, appOpens: f.appOpens + 1 }))
  // until the read, it is counted from the default
  expect(prefs.getPrefs().feedback.appOpens).toBe(1)
  await settle()
  expect(prefs.getPrefs().feedback).toEqual({ ...stored, appOpens: 5 })
  expect((await onDisk()).feedback).toEqual({ ...stored, appOpens: 5 })
})

test('with nothing stored, the early change stands', async () => {
  const prefs = await launch(null)
  prefs.setPref('chainReady', true)
  await settle()
  expect(prefs.getPrefs().chainReady).toBe(true)
  expect(await onDisk()).toMatchObject({ chainReady: true })
})

test('the read ending is a change React can see, even when nothing was stored', async () => {
  const prefs = await launch(null)
  // usePrefs' snapshot is the state object, and React reads `loaded` again
  // only when the snapshot is another object
  const before = prefs.getPrefs()
  await settle()
  expect(prefs.getPrefs()).not.toBe(before)
  expect(prefs.getPrefs()).toEqual(before)
})

test('useChainReady waits for the read, and does not flash the gate before it', () => {
  const hook = fs.readFileSync(path.join(__dirname, '..', 'src/state/useChainReady.ts'), 'utf8')
  expect(hook).toContain('!prefs.loaded || getPrefs().chainReady')
  expect(hook).toContain('[hasWallet, online, prefs.loaded]')
  expect(hook).toContain('return !prefs.loaded || prefs.chainReady')
})

test('the launch count of app opens is made on the value at the time', () => {
  // countFeedbackEvent('open') runs before the read (src/feedback/FeedbackHost.tsx)
  const feedback = fs.readFileSync(path.join(__dirname, '..', 'src/feedback/feedback.ts'), 'utf8')
  expect(feedback).toContain("updatePref('feedback', f =>")
  expect(feedback).not.toContain("setPref('feedback'")
})
