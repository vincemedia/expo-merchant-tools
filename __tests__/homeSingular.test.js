/**
 * @jest-environment node
 */
/**
 * One Home on the stack, ever (src/nav/home.tsx). Home is singular in the root
 * stack, which covers push and navigate; a replace to "/" skips that check and
 * leaves [Home, Home], whose two homeShape writes looped until React threw
 * "Maximum update depth exceeded". Back to Home is goHome / <HomeRedirect />.
 */
const fs = require('fs')
const path = require('path')

const root = path.resolve(__dirname, '..')

function sources(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return sources(p)
    return /\.(tsx?|jsx?)$/.test(e.name) ? [p] : []
  })
}

// "/" alone, or "/" with a query: Home either way
const HOME = String.raw`['"\`]/(\?[^'"\`]*)?['"\`]`
const BANNED = [
  { what: "router.replace('/')", re: new RegExp(String.raw`\.replace\(\s*` + HOME) },
  { what: "router.replace({ pathname: '/' })", re: new RegExp(String.raw`\.replace\(\s*\{\s*pathname:\s*` + HOME) },
  { what: '<Redirect href="/">', re: new RegExp(String.raw`<Redirect\s[^>]*href=\{?[^>]*` + HOME) }
]

test('nothing replaces a screen with Home (goHome / HomeRedirect instead)', () => {
  const found = []
  for (const file of [...sources(path.join(root, 'wallet-routes')), ...sources(path.join(root, 'src'))]) {
    const text = fs.readFileSync(file, 'utf8')
    text.split('\n').forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
      for (const { what, re } of BANNED) if (re.test(line)) found.push(`${path.relative(root, file)}:${i + 1} ${what}`)
    })
  }
  expect(found).toEqual([])
})

test('Home stays singular in the root stack', () => {
  const layout = fs.readFileSync(path.join(root, 'wallet-routes/_layout.tsx'), 'utf8')
  expect(layout).toMatch(/<StackScreen name="index" dangerouslySingular /)
})
