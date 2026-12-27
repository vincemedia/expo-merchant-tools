import fs from 'fs'
import path from 'path'
import { dark, light, typeStyle } from '../src/pos/theme'
const root = path.resolve(__dirname, '..')
const config = require('../app.config.js')

test('each weight used on the till is embedded on both platforms', () => {
  expect(fs.existsSync(path.resolve(root, config.icon))).toBe(true)
  expect(config.userInterfaceStyle).toBe('automatic')
  const [, fonts] = config.plugins.find((item: unknown) => Array.isArray(item) && item[0] === 'expo-font')
  for (const style of [
    typeStyle(16),
    typeStyle(13),
    typeStyle(14, true),
    typeStyle(20, true),
    typeStyle(42, true),
    typeStyle(22, false, true),
    typeStyle(23, true, true)
  ]) {
    const family = fonts.android.fonts.find((f: { fontFamily: string }) => f.fontFamily === style.fontFamily)
    const file = family.fontDefinitions.find((d: { weight: number }) => d.weight === Number(style.fontWeight)).path
    expect(fonts.ios.fonts).toContain(file)
    expect(fs.existsSync(path.resolve(root, file))).toBe(true)
  }
  expect(typeStyle(42, true)).toMatchObject({ fontFamily: 'Nunito', fontWeight: '800' })
  expect(typeStyle(23, true, true).fontFamily).toBe('Caveat')
})

test('gold actions keep ink labels in both wallet themes', () => {
  for (const theme of [light, dark]) {
    expect(theme.gold).toBe('#ffaf00')
    expect(theme.onGold).toBe('#2d2d31')
  }
})
