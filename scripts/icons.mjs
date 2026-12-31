// Rebuild the committed app icons with librsvg and ImageMagick 7.
// The unmasked SVG is the source for every size and Android layer.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const source = readFileSync('assets/merchant-tools.svg', 'utf8')
const background = source.match(/<rect id="background"[^>]+\/>/)[0]
const foreground = source.slice(source.indexOf('<g id="foreground"'), source.lastIndexOf('</svg>'))
const pieces = source.slice(0, source.indexOf(background))
const transform = foreground.match(/transform="([^"]+)"/)[1]
const layer = content => pieces + content + '</svg>'
// Android displays the central 72 dp of a 108 dp adaptive layer. Leave
// movement room for launcher effects while filling the entire background.
const adaptive = content =>
  layer('<g transform="translate(512 512) scale(.63) translate(-512 -512)">' + content + '</g>')
const stencil = `<g transform="${transform}">
  <mask id="cut"><rect width="1024" height="1024" fill="white"/><use href="#tick" stroke="black"/></mask>
  <g mask="url(#cut)" fill="white"><use href="#curl"/><use href="#sheet"/></g>
</g>`
function render(svg, name, size, alpha = false) {
  const input = execFileSync('rsvg-convert', ['-w', String(size * 2)], { input: svg, maxBuffer: 8 * 1024 ** 2 })
  execFileSync('magick', ['png:-', '-resize', String(size), '-strip', (alpha ? 'PNG32:' : 'PNG24:') + name], { input })
}
render(source, 'assets/merchant-tools.png', 1024)
render(layer(background), 'assets/icon-background.png', 1024)
render(adaptive(foreground), 'assets/icon-foreground.png', 1024, true)
render(adaptive(stencil), 'assets/icon-monochrome.png', 1024, true)
render(source, 'public/icon.png', 192)
// GitHub and video frames don't supply a launcher mask. Keep this cut separate from native assets.
const badge = source
  .replace(
    background,
    `<clipPath id="tile"><rect width="1024" height="1024" rx="240"/></clipPath>
    <g clip-path="url(#tile)">${background}`
  )
  .replace('</svg>', '</g></svg>')
render(badge, 'docs/images/merchant-tools-badge.png', 512, true)
