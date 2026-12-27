import fs from 'fs'
import path from 'path'
const appDir = path.resolve(__dirname, '..')
const config = require('../app.config.js')

test('the merchant app uses the branded icon and both Scrip typefaces', () => {
  expect(fs.existsSync(path.resolve(appDir, config.icon))).toBe(true)
  const entry = fs.readFileSync(path.join(appDir, 'app/index.tsx'), 'utf8')
  expect(entry).toContain('Geist_400Regular')
  expect(entry).toContain('Geist_600SemiBold')
  expect(entry).toContain('StoryScript_400Regular')
  expect(config.userInterfaceStyle).toBe('automatic')
})
