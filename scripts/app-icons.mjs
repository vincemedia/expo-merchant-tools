#!/usr/bin/env node
// The Bitcoin SV and Dragon home-screen icons, drawn from the marks the app
// already carries as paths (src/ui/bsvMarkPaths.ts, src/print/dragonPath.ts)
// rather than kept as artwork nobody can edit. Run again after changing a
// path, or any number here.
//
//   node scripts/app-icons.mjs
//
// Each icon is the mark in white, large, on a gold face that is lighter at the
// top than the bottom, with a soft shadow cast under the mark and its own
// under-edge in shade -- the whole of the bevel, and meant to be noticed only
// as depth. iOS takes the square whole; Android takes a transparent
// foreground, drawn smaller because its mask can crop a third of the way in,
// over the flat gold named in app.config.js.
//
// Needs Google Chrome (it draws the SVG, filters and all) and ImageMagick
// (the square icons carry no alpha channel).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const SIZE = 1024

/** the one gold, as a face lit from above */
const TOP = '#f7c51e'
const BOTTOM = '#d39d00'

const path = (file, name) => {
  const m = readFileSync(join(root, file), 'utf8').match(new RegExp(`export const ${name}\\s*=\\s*\\n?\\s*'([^']+)'`))
  if (!m) throw new Error(`no ${name} in ${file}`)
  return m[1]
}

const MARKS = {
  classic: { d: path('src/ui/bsvMarkPaths.ts', 'GLYPH'), box: 2500 },
  // the dragon's path paints the square's corners too; only the figure is wanted
  dragon: { d: path('src/print/dragonPath.ts', 'DRAGON'), box: 500, clip: 246 }
}

/** how much of the icon the mark inks: the square, then Android's foreground */
const SPEC = {
  classic: { mark: 'classic', axis: 'h', square: 0.6, foreground: 0.48 },
  dragon: { mark: 'dragon', axis: 'w', square: 0.74, foreground: 0.59 }
}

function page({ d, box, clip }, { axis, frac }, face) {
  return `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:transparent}</style>
<svg id="s" xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
  <defs>
    <linearGradient id="face" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${TOP}"/><stop offset="1" stop-color="${BOTTOM}"/>
    </linearGradient>
    <radialGradient id="dome" cx="50%" cy="34%" r="62%">
      <stop offset="0" stop-color="#ffe796" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#ffe796" stop-opacity="0"/>
    </radialGradient>
    ${clip ? `<clipPath id="figure"><circle cx="${box / 2}" cy="${box / 2}" r="${clip}"/></clipPath>` : ''}
    <filter id="raise" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#5a3e00" flood-opacity="0.26" result="cast"/>
      <feOffset in="SourceAlpha" dy="-9"/><feGaussianBlur stdDeviation="6" result="lifted"/>
      <feComposite in="SourceAlpha" in2="lifted" operator="out" result="underEdge"/>
      <feFlood flood-color="#e2c688" flood-opacity="0.38"/>
      <feComposite in2="underEdge" operator="in" result="bevel"/>
      <feMerge><feMergeNode in="cast"/><feMergeNode in="bevel"/></feMerge>
    </filter>
  </defs>
  ${face ? `<rect width="${SIZE}" height="${SIZE}" fill="url(#face)"/><rect width="${SIZE}" height="${SIZE}" fill="url(#dome)"/>` : ''}
  <g id="mark" filter="url(#raise)"><g id="fit"><path id="p" fill="#ffffff" d="${d}" ${clip ? 'clip-path="url(#figure)"' : ''}/></g></g>
</svg>
<script>
  // What the mark actually inks decides the scale, so no number here restates
  // the art. getBBox can't say: it counts the dragon's corners, which the clip
  // above takes away again, and would make its fraction a sixth of a lie and
  // leave it off centre. So the path is drawn once, clipped, and read back.
  var p = document.getElementById('p')
  var n = 512, cv = document.createElement('canvas')
  cv.width = cv.height = n
  var g = cv.getContext('2d'), s = n / ${box}
  g.scale(s, s)
  ${clip ? `g.beginPath(); g.arc(${box / 2}, ${box / 2}, ${clip}, 0, 2 * Math.PI); g.clip()` : ''}
  g.fill(new Path2D(p.getAttribute('d')))
  var a = g.getImageData(0, 0, n, n).data, x0 = n, y0 = n, x1 = -1, y1 = -1
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (a[(y * n + x) * 4 + 3] > 8) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  var b = { x: x0 / s, y: y0 / s, width: (x1 - x0 + 1) / s, height: (y1 - y0 + 1) / s }
  var k = ${SIZE} * ${frac} / (${JSON.stringify(axis)} === 'w' ? b.width : b.height)
  document.getElementById('fit').setAttribute('transform',
    'translate(' + (${SIZE} / 2 - (b.x + b.width / 2) * k) + ' ' + (${SIZE} / 2 - (b.y + b.height / 2) * k) + ') scale(' + k + ')')
</script>`
}

const out = mkdtempSync(join(tmpdir(), 'app-icons-'))
const shoot = (html, file) => {
  const src = join(out, 'page.html')
  writeFileSync(src, html)
  execFileSync(CHROME, [
    '--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${join(out, 'chrome')}`,
    '--hide-scrollbars', '--force-device-scale-factor=1', `--window-size=${SIZE},${SIZE}`,
    '--default-background-color=00000000', '--virtual-time-budget=4000',
    `--screenshot=${file}`, `file://${src}`
  ], { stdio: 'ignore' })
}

for (const [name, spec] of Object.entries(SPEC)) {
  const mark = MARKS[spec.mark]
  const square = join(out, `${name}.png`)
  shoot(page(mark, { axis: spec.axis, frac: spec.square }, true), square)
  // the App Store wants no alpha channel, even one that is opaque throughout
  execFileSync('magick', [square, '-alpha', 'remove', '-alpha', 'off', square])
  const foreground = join(out, `${name}-foreground.png`)
  shoot(page(mark, { axis: spec.axis, frac: spec.foreground }, false), foreground)

  // Bitcoin SV is the app's own icon; the rest are iOS alternates / Android aliases
  const [to, fg] = name === 'classic'
    ? ['assets/images/icon.png', 'assets/images/adaptive-icon.png']
    : [`assets/images/app-icons/${name}.png`, `assets/images/app-icons/${name}-foreground.png`]
  copyFileSync(square, join(root, to))
  copyFileSync(foreground, join(root, fg))
  console.log(`${to}\n${fg}`)
}
