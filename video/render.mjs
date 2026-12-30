// One clock for the film, stills, and README excerpt. All motion is deterministic.
import QRCode from 'qrcode'
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const [mode = 'stills', ...times] = process.argv.slice(2)
const dir = 'qa/results/launch'
mkdirSync(dir, { recursive: true })
const S = mode === 'proof' ? 0.5 : 1.5
const screen = createCanvas(720 * S, 1280 * S),
  ctx = screen.getContext('2d')
ctx.scale(S, S)
for (const [family, file] of [
  ['Heavy', 'nunito/900Black/Nunito_900Black'],
  ['Ink', 'nunito/800ExtraBold/Nunito_800ExtraBold'],
  ['Pen', 'caveat/700Bold/Caveat_700Bold']
]) {
  if (!GlobalFonts.registerFromPath('node_modules/@expo-google-fonts/' + file + '.ttf', family)) throw Error(file)
}
const UI = {}
async function load(path, names, ext) {
  await Promise.all(
    names.split(' ').map(async name => {
      UI[name] = await loadImage(path + '/' + name + '.' + ext)
    })
  )
}
await load('docs/images', 'catalogue checkout split receipt rewards tablet-payment setup', 'png')
await load('video/shots', 'zero one two basket report inventory', 'webp')
await load('assets/cafe', 'cappuccino flat-white', 'jpg')
await load('video/shots', 'cup0 cup1 cup2 accounts', 'png')
await load('video/shots/setup', 'host wallet choices', 'png')
UI.logo = await loadImage('assets/merchant-tools.png')
const gold = '#ffbd30',
  paper = '#fffaf1',
  night = '#100e0e',
  tau = 2 * Math.PI
let t
const clamp = x => Math.min(1, Math.max(0, x))
const mix = (a, b, k) => a + (b - a) * k
function ramp(a, b, now = t) {
  return clamp((now - a) / (b - a))
}
const ease = (a, b, now = t) => 0.5 - 0.5 * Math.cos(Math.PI * ramp(a, b, now))
const out = (a, b) => 1 - (1 - ramp(a, b)) ** 3
const pop = (a, b) => {
  const u = ramp(a, b) - 1
  return 1 + 2.35 * u ** 3 + 1.35 * u ** 2
}
function layer(x, y, scale, angle, alpha, draw) {
  if (alpha <= 0 || scale <= 0) return
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  ctx.rotate((angle * Math.PI) / 180)
  ctx.globalAlpha *= clamp(alpha)
  draw()
  ctx.restore()
}
function rect(x, y, w, h, r, fill, stroke, lw = 1) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lw
    ctx.stroke()
  }
}
function circle(x, y, r, fill, stroke, lw = 1) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = lw
    ctx.stroke()
  }
}
function grad(x, y, w, h, ...colors) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function shade(x, y, w, h, r, depth = 1) {
  for (let i = 1; i <= 5; i++)
    rect(x - i * 2 * depth, y + i * 4 * depth, w + 4 * i * depth, h + 3 * i * depth, r + i * 2, '#1408010c')
}
function word(s, x, y, size, color = paper, font = 'Heavy', align = 'center', max = 650) {
  ctx.fillStyle = color
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.font = size + 'px ' + font
  ctx.fillText(s, x, y, max)
}
// Build a phrase word by word, measured as a unit so the centre never jumps.
function phrase(s, y, size, at, pen = false, color = pen ? gold : paper, x = 360, max = 636) {
  const font = pen ? 'Pen' : 'Heavy'
  ctx.font = size + 'px ' + font
  const words = s.split(' '),
    space = ctx.measureText(' ').width
  const widths = words.map(w => ctx.measureText(w).width)
  const total = widths.reduce((a, b) => a + b) + space * (words.length - 1)
  let left = -total / 2
  layer(x, y, Math.min(1, max / total), pen ? -3 : 0, 1, () => {
    words.forEach((w, i) => {
      const u = out(at + 0.065 * i, at + 0.065 * i + 0.43)
      layer(left, (1 - u) * 40, 1, 0, u, () => word(w, 0, 0, size, color, font, 'left', 1000))
      left += widths[i] + space
    })
  })
}
function photo(img, x, y, w, h, zoom = 1) {
  const ratio = Math.max(w / img.width, h / img.height) * zoom
  const a = w / ratio,
    b = h / ratio
  ctx.drawImage(img, (img.width - a) / 2, (img.height - b) / 2, a, b, x, y, w, h)
}
function tap(x, y, at) {
  const k = ramp(at - 0.14, at + 0.42)
  if (k <= 0 || k >= 1) return
  const u = Math.sin(k * Math.PI)
  layer(x, y, 1, 0, u, () => {
    circle(0, 0, 19 + 54 * k, '#ffba2628', '#ffb10c', 4)
    circle(0, 0, 18 - 6 * u, '#fffdf5df', '#a66600', 2)
  })
}
// Positions within the glass use fractions of the actual simulator capture.
function device(name, width, cy, { x = 360, angle = 0, opacity = 1, tablet = false, draw, shine = 0 } = {}) {
  const img = UI[name],
    h = (width * img.height) / img.width
  const rim = width * (tablet ? 0.031 : 0.034),
    r = width * (tablet ? 0.037 : 0.125)
  layer(x, cy, 1, angle, opacity, () => {
    const w = width + 2 * rim,
      H = h + 2 * rim
    shade(-w / 2, -H / 2, w, H, r + rim)
    const metal = grad(-w / 2, -H / 2, w * 0.8, H, '#777471', '#f9efdd', '#494740', '#1a1918', '#b9ac9c', '#514a40')
    if (!tablet)
      for (let [pos, l] of [
        [0.23, 0.035],
        [0.31, 0.07],
        [0.4, 0.07]
      ])
        rect(-w / 2 - 3, -H / 2 + H * pos, 6, l * H, 3, metal)
    rect(-w / 2, -H / 2, w, H, r + rim, metal)
    rect(-w / 2 + 3, -H / 2 + 3, w - 6, H - 6, r + rim - 3, '#0a0909')
    ctx.translate(-width / 2, -h / 2)
    rect(0, 0, width, h, r)
    ctx.clip()
    ctx.drawImage(img, 0, 0, width, h)
    if (!tablet) rect(width * 0.343, h * 0.013, width * 0.314, h * 0.036, h * 0.018, '#080808')
    if (draw) draw(width, h)
    if (shine > 0 && shine < 1) {
      let a = mix(-w * 2, w * 1.6, shine)
      ctx.fillStyle = grad(a, 0, w * 0.45, H * 0.11, '#ffffff00', '#ffffff28', '#ffffff00')
      ctx.fillRect(0, 0, width, h)
    }
  })
}
function focus(w, h, x, y, ww, hh, at, until) {
  const alpha = ease(at, at + 0.24) * (1 - ease(until - 0.29, until))
  layer(0, 0, 1, 0, alpha, () => {
    ctx.beginPath()
    ctx.rect(-3, -3, w + 6, h + 6)
    ctx.roundRect(w * x, h * y, w * ww, h * hh, 18)
    ctx.fillStyle = '#100b055f'
    ctx.fill('evenodd')
    rect(w * x, h * y, w * ww, h * hh, 18, null, gold, 4)
  })
}
function icon(x, y, size, at) {
  const s = pop(at, at + 0.6)
  layer(x, y, s, 12 * (s - 1), out(at, at + 0.25), () => {
    shade(-size / 2, -size / 2, size, size, size * 0.24, 0.55)
    rect(-size / 2, -size / 2, size, size, size * 0.24)
    ctx.clip()
    ctx.drawImage(UI.logo, -size / 2, -size / 2, size, size)
  })
}
const mint = '#97f5b5',
  green = '#006541',
  blue = '#114ce2',
  white = '#ffffff'
const stageColors = {
  honey: ['#ffe6a5', '#ffc238', '#ef8b0e'],
  espresso: ['#493225', '#231916', '#110e0d'],
  cream: ['#fffcf5', '#fff1d9', '#edd0a3'],
  paid: ['#0daf6d', '#00774c', '#004734']
}
const plates = {}
function stage(name) {
  if (!plates[name]) {
    const p = createCanvas(screen.width, screen.height),
      g = p.getContext('2d')
    const fill = g.createRadialGradient(
      p.width * 0.4,
      p.height * 0.32,
      0,
      p.width * 0.4,
      p.height * 0.32,
      p.height * 0.79
    )
    stageColors[name].forEach((v, i) => fill.addColorStop(i * 0.5, v))
    g.fillStyle = fill
    g.fillRect(0, 0, p.width, p.height)
    // Fine paper grain. Keep it still between frames.
    const texture = g.getImageData(0, 0, p.width, p.height)
    let seed = 25
    for (let i = 0; i < texture.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      const d = (seed >>> 29) - 4
      for (let j = 0; j < 3; j++) texture.data[i + j] += d
    }
    g.putImageData(texture, 0, 0)
    plates[name] = p
  }
  ctx.drawImage(plates[name], 0, 0, 720, 1280)
}
function cup(n, x, y, h, angle) {
  const w = (h * 11) / 14
  layer(x, y, 1, angle, 1, () => ctx.drawImage(UI['cup' + n], -w / 2, -h / 2, w, h))
}
function label(text, x, y, w, bg = night, ink = paper, size = 24) {
  rect(x - w / 2, y - 26, w, 52, 26, bg)
  word(text, x, y, size, ink, 'Ink', 'center', w - 29)
}
function snap(s, y, fs, at, ink = night, x = 360, max = 636) {
  const k = pop(at, at + 0.39)
  layer(x, y + 45 * (1 - k), 0.76 + 0.24 * k, 3 * (1 - k), out(at, at + 0.16), () =>
    word(s, 0, 0, fs, ink, 'Heavy', 'center', max)
  )
}
function line(points, color, width) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.stroke()
}
function rays(x, y, r, at, ink = paper) {
  const p = out(at, at + 0.6)
  if (p === 0 || p === 1) return
  for (let i = 0; i < 18; i++)
    layer(x, y, 1, i * 20 + p * 9, 1 - p ** 3, () =>
      line(
        [
          [0, r * p],
          [0, r * p + 85 * Math.sin(p * 3.14)]
        ],
        ink,
        8
      )
    )
}
function tick(x, y, r, at, fg = green, bg = white) {
  layer(x, y, pop(at, at + 0.42), 0, 1, () => {
    circle(0, 0, r, bg)
    line(
      [
        [-r * 0.49, 0],
        [-r * 0.13, r * 0.34],
        [r * 0.5, -r * 0.32]
      ],
      fg,
      r * 0.16
    )
  })
}
function opening() {
  if (t < 4) {
    const cash = t < 2,
      a = cash ? 0 : 2,
      u = t - a,
      color = cash ? night : gold
    stage(cash ? 'honey' : 'espresso')
    const z = out(a, a + 0.6),
      sign = cash ? -1 : 1
    circle(360, 743, 294 + 20 * z, cash ? '#fff5df' : '#ffb421')
    circle(360, 743, 337 + 20 * z, null, cash ? '#fff5df' : '#ffb421', 2)
    phrase(cash ? 'Can I pay in' : 'And', 151, 66, a - 0.3, true, color)
    snap(cash ? 'Cash?' : 'Bitcoin SV?', 290, cash ? 166 : 114, a - 0.08, color)
    cup(
      cash ? 1 : 0,
      360 + sign * 74 * (1 - z),
      742 - 14 * u + 56 * (1 - z),
      796 + 90 * (1 - z),
      sign * (10 + 13 * (1 - z) - 5 * u)
    )
    layer(cash ? 542 : 177, 969, pop(a + 1.33, a + 1.7), cash ? -8 : 7, 1, () =>
      label(cash ? 'Sure.' : 'Of course.', 0, 0, 224, cash ? night : paper, cash ? paper : night, 32)
    )
  } else if (t < 6) {
    stage('cream')
    phrase('No, I mean…', 250, 78, 4, true, night)
    const p = out(4, 4.55),
      q = pop(5.15, 5.55)
    cup(1, 90 * p - 114 * q, 797, 695, -18 + 8 * p)
    cup(0, 720 - 90 * p + 114 * q, 797, 695, 18 - 8 * p)
    layer(360, 641, q, -6, 1, () => {
      circle(0, 0, 271, gold)
      word('Both.', 0, -10, 164, night)
      line(
        [
          [-174, 89],
          [10, 76],
          [168, 85]
        ],
        night,
        9
      )
    })
  } else if (t < 8) {
    stage('espresso')
    layer(360, 633, 1, -7, 1, () => rect(-550, -1200, 1100, 1200, 0, gold))
    snap('CASH', 159, 139, 5.91, night)
    snap('+ BSV', 1009, 155, 6.35, gold)
    const p = pop(5.96, 6.59)
    device('checkout', 281 * p + 9 * (t - 6), 584, { angle: 23 - 12 * p - 5 * (t - 6), shine: ramp(6.32, 7.23) })
  } else {
    stage('honey')
    const k = out(8, 8.52)
    rays(360, 418, 416, 8, night)
    icon(360, 415, 238, 7.93)
    snap('Merchant', 687, 128, 8.09)
    snap('Tools', 822, 165, 8.29)
    phrase('Your phone. Your till.', 985, 66, 8.74, true, night)
    cup(0, -145 + 75 * k, 1020, 610, 25)
    cup(1, 879 - 95 * k, 151, 616, 32)
  }
}
function drinks() {
  stage('espresso')
  for (let i = 0; i < 3; i++) {
    const a = [9.87, 10.5, 11.5][i],
      p = out(a, a + 0.35)
    if (t < a) break
    const y = i * 369,
      dir = i % 2 ? 1 : -1
    layer(dir * (1 - p) * 720, y, 1, 0, 1, () => {
      photo(UI[i === 2 ? 'flat-white' : 'cappuccino'], 0, 0, 720, 365, 1.05 + 0.07 * (t - a) + 0.2 * (1 - p))
      label('0' + (i + 1), 65, 57, 79, night, gold, 26)
      label(i === 2 ? 'Flat white' : 'Cappuccino', 568, 311, 245, paper, night, 30)
    })
  }
}
function detail(name, at, titleText, sub, center, box) {
  stage('espresso')
  const k = out(at, at + 0.45),
    w = 595 + 17 * (t - at)
  phrase(titleText, 141, 72, at - 0.14)
  phrase(sub, 237, 69, at + 0.08, true)
  ctx.save()
  rect(0, 330, 720, 950, 0)
  ctx.clip()
  device(name, w, 739 + ((0.5 - center) * w * UI[name].height) / UI[name].width + 110 * (1 - k), {
    angle: 3 * (1 - k),
    draw: (w, h) => focus(w, h, ...box, at + 0.28, at + 2.55)
  })
  ctx.restore()
  rect(0, 330, 720, 56, 0, grad(0, 330, 0, 56, '#1c130e80', '#1c130e00'))
}
function counter() {
  stage('honey')
  const q = ease(16.37, 16.98)
  snap(t < 16.62 ? 'On your phone.' : 'Or tablet.', 145, 83, t < 16.62 ? 14.93 : 16.57)
  if (q > 0) {
    device('tablet-payment', 652 + 21 * ease(16.95, 18), 705, {
      x: 360 + 850 * (1 - q),
      angle: 4 * (1 - q),
      tablet: true,
      shine: ramp(16.81, 17.92)
    })
    cup(1, 150, 1026 + 604 * (1 - out(16.82, 17.35)), 534, -13)
    cup(0, 545, 1031 + 624 * (1 - out(16.97, 17.5)), 550, 13)
  }
  if (q < 1)
    device(t < 15.26 ? 'zero' : t < 15.73 ? 'one' : t < 16.19 ? 'two' : 'catalogue', 422, 675, {
      x: 360 - 830 * q,
      angle: -5 * q,
      draw: (w, h) => [15.25, 15.72, 16.18].forEach((a, i) => tap(w * (i < 2 ? 0.25 : 0.75), h * 0.347, a))
    })
}
function split() {
  stage('cream')
  const p = out(18, 18.48),
    u = ease(19.59, 20.07)
  const w = 490 + 130 * p - 46 * u,
    y = 756 + 43 * u + 185 * (1 - p)
  device(t < 19.8 ? 'checkout' : 'split', w, y, {
    angle: 3 - 3 * p,
    draw: (w, h) => {
      if (t < 19.8) {
        focus(w, h, 0.506, 0.622, 0.428, 0.087, 18.86, 19.87)
        tap(w * 0.715, h * 0.665, 19.65)
      } else {
        focus(w, h, 0.026, 0.25, 0.95, 0.122, 19.95, 21.04)
        focus(w, h, 0.026, 0.438, 0.95, 0.145, 20.98, 22.26)
      }
    }
  })
}
function amounts() {
  stage('espresso')
  phrase('One order', 174, 66, 21.92, true)
  snap('€10.80', 319, 146, 21.95, paper)
  const rows = [
    ['Cash', '€2.80', paper],
    ['Bitcoin SV', '€8.00', gold]
  ]
  rows.forEach(([name, price, c], i) => {
    const a = 22.25 + i * 0.52,
      k = pop(a, a + 0.52)
    layer(360 + (1 - k) * 740 * (i ? -1 : 1), 569 + i * 238, 1, 0, 1, () => {
      rect(-310, -106, 620, 212, 37, c)
      word(name, -269, -3, 44, night, 'Heavy', 'left', 222)
      word(price, 276, -6, 84, night, 'Heavy', 'right', 283)
    })
  })
  phrase('Ready to scan', 1025, 59, 23.85)
}
// Both destinations are offline demos. No invoice or wallet data in the film.
function demoCode(page) {
  const code = QRCode.create('https://merchant-tools-docs.vercel.app/' + page + '.html', {
    errorCorrectionLevel: 'M'
  }).modules
  const unit = 14,
    pad = 4 * unit,
    size = unit * (code.size + 8)
  const canvas = createCanvas(size, size),
    qc = canvas.getContext('2d')
  qc.fillStyle = white
  qc.fillRect(0, 0, size, size)
  qc.fillStyle = night
  for (let y = 0; y < code.size; y++)
    for (let x = 0; x < code.size; x++) if (code.get(y, x)) qc.fillRect(pad + x * unit, pad + y * unit, unit, unit)
  return canvas
}
const qr = demoCode('checkout'),
  customise = demoCode('customise')
function scan() {
  stage('espresso')
  const k = out(25, 25.53),
    z = ease(27.1, 27.54),
    close = ease(29.48, 30)
  phrase('€8.00 in BSV', 147, 77, 24.9)
  phrase('Scan to try the demo', 243, 56, 25.16, true)
  layer(360, 642, 0.66 + 0.34 * k - 0.105 * z - 0.07 * close, 10 * (1 - k), 1, () => {
    rect(-274, -274, 548, 548, 48, white)
    ctx.drawImage(qr, -251, -251, 502, 502)
    for (let i = 0; i < 4; i++)
      layer(0, 0, 1, 90 * i, 1, () =>
        line(
          [
            [-300, -220],
            [-300, -300],
            [-220, -300]
          ],
          z > 0.5 ? mint : gold,
          10
        )
      )
    const b = ramp(25.71, 27.14),
      y = -252 + b * 504
    if (b > 0 && b < 1) {
      rect(-267, y - 94, 534, 94, 0, grad(0, y - 94, 0, 94, '#ffb10000', '#ffb10090'))
      rect(-267, y - 4, 534, 8, 4, gold)
    }
  })
  layer(360, 997, pop(27.1, 27.51), 0, 1, () => label('Approve in your wallet', 0, 0, 488, mint, night, 36))
  word('Practice only  •  No money moves', 360, 1080, 26, paper, 'Ink')
  circle(360, 641, 776 * ease(29.79, 30), paper)
}
function paid() {
  stage('cream')
  const k = out(30.36, 30.85),
    w = 586 + 18 * k
  rays(360, 545, 503, 29.99, gold)
  layer(360, 535 - 405 * k, 1 - 0.65 * k, 0, 1, () => tick(0, 0, 161, 29.94, green, '#e2f5e8'))
  snap('Paid.', 785 - 508 * k, 119, 30.06, night)
  if (k > 0)
    device('receipt', w, 762 + (w * 0.24 * UI.receipt.height) / UI.receipt.width + 528 * (1 - k), {
      angle: 6 * (1 - k),
      shine: ramp(30.85, 31.9)
    })
}
function ticket() {
  stage('honey')
  const k = out(32, 32.51),
    tear = ease(34.15, 34.49)
  rect(42, 86, 636, 47, 24, night)
  layer(360, 104 + 25 * tear, 1, tear * -4, 1, () => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(-330, 0, 660, 1030)
    ctx.clip()
    ctx.translate(0, -920 * (1 - k))
    shade(-276, 0, 552, 900, 1)
    rect(-276, 0, 552, 904, 0, paper)
    for (let i = 0; i < 23; i++) {
      const x = -276 + i * 24
      ctx.beginPath()
      ctx.moveTo(x, 902)
      ctx.lineTo(x + 12, 917)
      ctx.lineTo(x + 24, 902)
      ctx.fillStyle = paper
      ctx.fill()
    }
    word('Caffeine Corner', 0, 104, 52, night)
    word('PRACTICE RECEIPT', 0, 170, 24, green)
    for (let y of [228, 444, 728]) for (let x = -229; x < 226; x += 19) rect(x, y, 11, 3, 1, '#b3a896')
    for (const [name, value, y, at] of [
      ['2 × Cappuccino', '€7.00', 297, 32],
      ['1 × Flat white', '€3.80', 376, 32],
      ['Cash', '€2.80', 533, 32.44],
      ['Bitcoin SV', '€8.00', 633, 32.86],
      ['Total', '€10.80', 801, 32]
    ]) {
      const f = out(at, at + 0.41)
      if (y > 500 && y < 700) rect(-247, y - 37, 494 * f, 81, 9, '#ffdc73')
      word(name, -226, y, y > 700 ? 51 : 34, night, 'Ink', 'left')
      word(value, 226, y, y > 700 ? 53 : 38, night, 'Heavy', 'right')
    }
    layer(111, 416, pop(33.58, 33.88), -11, 1, () => {
      rect(-102, -49, 204, 98, 9, paper, green, 6)
      word('PAID', 0, -2, 61, green)
    })
    ctx.restore()
  })
}
function points() {
  stage('cream')
  snap('+2 points', 141, 119, 34.95, night)
  phrase('toward a free coffee', 265, 65, 35.18, true, green)
  const lift = out(35, 35.62)
  // The card is the app capture at 3x. Keep its branding, points and earning rule together.
  layer(360, 650 + 180 * (1 - lift), 606 / 370, -7 * (1 - lift), 1, () => {
    shade(-185, -162, 370, 324, 24)
    rect(-185, -162, 370, 324, 24)
    ctx.clip()
    ctx.drawImage(UI.rewards, 48, 438, 1110, 972, -185, -162, 370, 324)
    const x = -305 + 686 * ease(35.22, 37.64)
    rect(-185, -162, 370, 324, 24, grad(x, -160, 80, 34, '#ffffff00', '#ffffff18', '#ffffff00'))
    for (const [i, cx] of [-136, -71.5].entries()) {
      const at = 35.53 + i * 0.49
      const k = out(at, at + 0.55)
      layer(cx, -36, 1, 0, Math.sin(Math.PI * k), () => circle(0, 0, 25 + 11 * k, null, gold, 3))
    }
  })
  cup(2, 620, 1051 + 410 * (1 - out(36.53, 37)), 340, 16)
  layer(254, 1015, pop(36.65, 37.05), -4, 1, () => label('8 more to go', 0, 0, 365, gold, night, 44))
}
function accounting() {
  stage('cream')
  phrase('For the accountant', 133, 63, 41.94, false, night)
  phrase('One ZIP file', 228, 78, 42.22, true, green)
  const k = out(42, 42.64),
    q = ease(42.85, 43.54),
    r = ease(44.51, 45.24)
  for (const i of [-1, 1, 0]) {
    layer(
      360 + i * 98 * q * (1 - r),
      771 + 815 * (1 - k) + Math.abs(i) * 54 - 22 * q + 95 * r,
      1 - 0.44 * r,
      i * 11 * q - 3 + 3 * r,
      1,
      () => {
        shade(-276, -390, 552, 780, 6)
        rect(-276, -390, 552, 780, 6, white)
        if (i === 0) ctx.drawImage(UI.accounts, -274, -388, 548, 776)
        else {
          rect(-276, -390, 552, 13, 4, i === 1 ? green : blue)
          for (let j = 0; j < 20; j++) rect(-242, -337 + j * 33, 484, 20, 3, j % 2 ? '#f8f6f1' : '#d5e0e9')
        }
      }
    )
  }
  layer(360, 1040 - 172 * r + 0.4 * (1 - k) * 1000, 1, 0, 1, () => {
    rect(-313, -63, 626, 421, 40, grad(0, -60, 0, 315, '#ffce57', '#ee990e'))
    rect(-313, -64, 626, 6, 3, '#ffe7a0')
    word('PDF  +  CSV', 0, 8, 45, night)
    layer(0, 126, pop(45.03, 45.47), 0, 1, () => label('Accounts.zip', 0, 0, 361, night, paper, 35))
  })
}
function independence() {
  const i = t < 47.57 ? 0 : t < 49 ? 1 : 2,
    a = [46, 47.57, 49][i],
    k = out(a, a + 0.46)
  stage(['espresso', 'honey', 'paid'][i])
  const color = [gold, night, mint][i],
    fg = [night, gold, green][i]
  const panel = UI[['choices', 'host', 'wallet'][i]]
  const h = (panel.height * 632) / panel.width
  const y = (860 - h) / 2 + 34
  for (let n = 0; n < 3; n++) circle(360, y, 223 + 65 * n + 42 * (t - a), null, color + '3d', 2)
  layer(360, y, 0.68, 0, 1, () => {
    layer(0, 0, 1.3 - 0.3 * k, -15 * (1 - k) - 3 * Math.cos(t * 3), k, () => {
      rect(-191, -191, 382, 382, 91, color)
      if (i === 0) {
        line(
          [
            [-65, -67],
            [-136, 0],
            [-65, 67]
          ],
          fg,
          28
        )
        line(
          [
            [65, -67],
            [136, 0],
            [65, 67]
          ],
          fg,
          28
        )
        line(
          [
            [25, -99],
            [-25, 99]
          ],
          fg,
          28
        )
      } else if (i === 1) {
        for (let j = -1; j < 2; j++) {
          const y = j * 87
          rect(-124, y - 35, 248, 70, 19, fg)
          circle(-84, y, 10, night)
          line(
            [
              [12, y],
              [90, y]
            ],
            night,
            12
          )
        }
      } else {
        layer(0, 0, 1, -42, 1, () => {
          circle(-72, 0, 62, null, fg, 30)
          line(
            [
              [-2, 0],
              [133, 0],
              [133, 50]
            ],
            fg,
            32
          )
          line(
            [
              [73, 0],
              [73, 39]
            ],
            fg,
            30
          )
        })
      }
    })
  })
  const rise = out(a + 0.04, a + 0.37)
  layer(360, 860 - h / 2 + 68 * (1 - rise), 0.94 + 0.06 * rise, 0, rise, () => {
    shade(-316, -h / 2, 632, h, 23)
    rect(-316, -h / 2, 632, h, 23)
    ctx.clip()
    ctx.drawImage(panel, -316, -h / 2, 632, h)
  })
  snap(['Open source.', 'Self-hosted.', 'Your keys.'][i], 975, 94, a, color)
  if (i === 0) tap(330, 860 - h + 143, 46.94)
  if (i === 1) tap(357, 808, 48.55)
}
function demo() {
  stage('honey')
  const p = out(50.5, 50.99)
  device('setup', 424 + 106 * p, 624 - 66 * p, {
    angle: -4 + 4 * p,
    draw: (w, h) => {
      focus(w, h, 0.031, 0.298, 0.944, 0.328, 50.91, 52.4)
      tap(w * 0.5, h * 0.57, 51.74)
    }
  })
}
function brand() {
  stage('espresso')
  const k = out(52, 52.51)
  circle(360, -195, 575 * k, gold)
  icon(360, 130, 128, 51.98)
  snap('Merchant Tools', 264, 75, 52.1, night)
  phrase('Try the demo café.', 452, 64, 52.2)
  phrase('Then make it yours.', 534, 73, 53.1, true)
  const show = out(52.34, 52.74)
  layer(360, 796 + 65 * (1 - show), 0.85 + 0.15 * show, 0, show, () => {
    rect(-191, -191, 382, 382, 31, white)
    ctx.drawImage(customise, -175, -175, 350, 350)
  })
  layer(360, 1053, pop(52.59, 53), 0, 1, () => label('Scan to build a practice shop', 0, 0, 486, gold, night, 29))
}
function closing() {
  stage('cream')
  const q = out(57.61, 58.06),
    k = ease(58.42, 58.94)
  if (t < 57.61) phrase('Three names?', 238, 99, 55.97, false, night)
  else if (t < 58.64) snap('Just one.', 236, 119, 57.61)
  else {
    snap('All mine.', 228, 134, 58.63)
    layer(360, 391, pop(59.18, 59.55), -8, 1, () => {
      ctx.beginPath()
      ctx.moveTo(0, 47)
      ctx.bezierCurveTo(-123, -29, -29, -82, 0, -34)
      ctx.bezierCurveTo(29, -82, 123, -29, 0, 47)
      ctx.fillStyle = '#ed4b29'
      ctx.fill()
    })
  }
  layer(360, 107, 1, 0, out(56.48, 57), () => word('MERCHANT TOOLS', 0, 0, 24, green))
  for (const [i, x] of [
    [2, -1],
    [1, 1],
    [0, 0]
  ]) {
    const p = pop(55.86 + [0.44, 0.22, 0][i], 56.56 + [0.44, 0.22, 0][i])
    cup(
      i,
      360 + x * (207 - 46 * k),
      730 + Math.abs(x) * -22 + 850 * (1 - p) + 61 * k,
      493 + 92 * q + (x === 0 ? 102 : 0) + 58 * k,
      x * (14 - 4 * q)
    )
  }
}
function finale() {
  if (t < 30) scan()
  else if (t < 32) paid()
  else if (t < 35) ticket()
  else if (t < 38) points()
  else if (t < 40) detail('inventory', 38, 'Stock updates.', '38 and 39 left', 0.518, [0.019, 0.431, 0.962, 0.193])
  else if (t < 42) detail('report', 40, 'Cash drawer', '€2.80', 0.46, [0.017, 0.381, 0.965, 0.111])
  else if (t < 46) accounting()
  else if (t < 50.5) independence()
  else if (t < 52) demo()
  else if (t < 56) brand()
  else closing()
}
function draw(time) {
  t = time
  if (t < 10) opening()
  else if (t < 13) drinks()
  else if (t < 15) detail('basket', 13, 'Three drinks.', '€10.80', 0.335, [0.02, 0.23, 0.96, 0.3])
  else if (t < 18) counter()
  else if (t < 22) split()
  else if (t < 25) amounts()
  else finale()
}
function cover() {
  t = 57
  stage('espresso')
  circle(360, 981, 540, gold)
  icon(360, 122, 110, 0)
  word('Merchant Tools', 360, 278, 82)
  phrase('Cash + Bitcoin SV', 379, 75, 0, true)
  cup(2, 89, 760, 603, -16)
  cup(1, 667, 840, 721, 17)
  device('checkout', 404, 978, { x: 347, angle: 5 })
  cup(0, 91, 1142, 459, -13)
  writeFileSync('docs/images/merchant-tools.jpg', screen.toBuffer('image/jpeg', 94))
  const banner = createCanvas(1080, 608),
    b = banner.getContext('2d')
  for (const [i, name] of ['zero', 'one', 'two', 'catalogue', 'checkout', 'split', 'receipt'].entries()) {
    stage('espresso')
    circle(610, 214, 222, gold)
    circle(610, 214, 233, null, '#ffb03380', 1)
    circle(610, 214, 251, null, '#ffb03344', 1)
    icon(65, 59, 46, 0)
    word('Merchant Tools', 106, 59, 24, paper, 'Ink', 'left')
    word('Keep your POS.', 39, 145, 45, paper, 'Heavy', 'left', 282)
    phrase('Add Bitcoin SV.', 204, 58, 0, true, gold, 188, 298)
    word('Cash and BSV on one receipt.', 44, 266, 18, paper, 'Ink', 'left')
    rect(43, 311, 215, 46, 23, gold)
    ctx.beginPath()
    ctx.moveTo(64, 326)
    ctx.lineTo(76, 334)
    ctx.lineTo(64, 342)
    ctx.fillStyle = night
    ctx.fill()
    word('Watch the film', 88, 334, 15, night, 'Heavy', 'left')
    word('1:00', 228, 334, 13, '#5d3300')
    cup(2, 684, 170, 267, 20)
    cup(1, 403, 155, 190, -19)
    device(name, 207, 255, { x: 521, angle: 6 })
    cup(0, 389, 341, 230, -11)
    b.drawImage(screen, 0, 0, 1080, 608, 0, 0, 1080, 608)
    writeFileSync(dir + '/cover-' + i + '.png', banner.toBuffer('image/png'))
  }
}

if (mode === 'cover') cover()
else if (mode === 'movie') {
  const [start = 0, end = 60] = times.map(Number)
  const dest = dir + (times.length ? '/part-' + start + '.mp4' : '/picture.mp4')
  const encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1080x1920',
      '-r',
      '60',
      '-i',
      '-',
      '-vf',
      'scale=out_color_matrix=bt709,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-threads',
      '3',
      '-crf',
      '16',
      dest
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  )
  const done = once(encoder, 'exit')
  for (let f = start * 60; f < end * 60; f++) {
    draw(f / 60)
    if (!encoder.stdin.write(screen.data())) await once(encoder.stdin, 'drain')
    if (f % 150 === 0) console.log(f / 60 + 's', new Date().toISOString())
  }
  encoder.stdin.end()
  if ((await done)[0] !== 0) throw Error('Video encoding failed')
} else {
  for (const time of times.length ? times.map(Number) : Array.from({ length: 60 }, (_, i) => i + 0.48)) {
    draw(time)
    writeFileSync(dir + '/' + mode + '-' + time.toFixed(2).padStart(5, '0') + '.jpg', screen.toBuffer('image/jpeg', 96))
  }
}
