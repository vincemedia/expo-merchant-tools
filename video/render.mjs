// One clock for the film, stills, and README excerpt. All motion is deterministic.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const [mode = 'stills', ...times] = process.argv.slice(2)
const dir = 'qa/results/film'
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
await load('docs/images', 'catalogue checkout split receipt rewards tablet setup tasks setup-shop', 'png')
await load('video/shots', 'zero one two basket request card report inventory', 'webp')
await load('assets/cafe', 'cappuccino flat-white croissant matcha', 'jpg')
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
  ctx.save()
  ctx.shadowOffsetY = 22 * S * depth
  ctx.shadowBlur = 42 * S * depth
  ctx.shadowColor = '#0009'
  rect(x, y, w, h, r, '#100e0f')
  ctx.restore()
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
function title(top, bottom, at, y = 134) {
  phrase(top, y, 56, at)
  phrase(bottom, y + 73, 80, at + 0.15, true)
}
function photo(img, x, y, w, h, zoom = 1) {
  const ratio = Math.max(w / img.width, h / img.height) * zoom
  const a = w / ratio,
    b = h / ratio
  ctx.drawImage(img, (img.width - a) / 2, (img.height - b) / 2, a, b, x, y, w, h)
}
function glow(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r)
}
function ground() {
  ctx.fillStyle = night
  ctx.fillRect(0, 0, 720, 1280)
  glow(100 + 220 * Math.sin(t * 0.61), 245 + 140 * Math.sin(t * 0.71), 690, '#b6631a55')
  glow(620 + 130 * Math.cos(t * 0.52), 1045 + 145 * Math.cos(t * 0.33), 700, '#d4952736')
  // Reflected saucer rims in the background.
  for (let i = 0; i < 2; i++)
    layer(330 + 100 * Math.sin(t * 0.4 + i), i ? 1470 : -265, 1, 7 * Math.sin(t * 0.31 + i), 0.72, () => {
      const r = 510 + 50 * Math.cos(t * 0.55 + i)
      const line = grad(-500, 0, 1000, 0, '#ffb82b00', '#ffc64423', '#ffcf7488', '#ffd25700')
      ctx.save()
      ctx.scale(1.48, 1)
      ctx.shadowBlur = 28 * S
      ctx.shadowColor = '#ffad00'
      circle(0, 0, r, null, line, 2)
      circle(0, 0, r + 11, null, '#ffb82b14', 1)
      ctx.restore()
    })
  for (let i = 1; i < 53; i++) {
    const x = (i * 301.77 + 9 * Math.sin(t * 0.8 + i)) % 720,
      y = 1280 - ((i * 179.34 + t * (9 + (i % 9))) % 1280)
    circle(x, y, 0.8 + (i % 3) * 0.42, 'rgba(255,209,127,' + (0.105 + 0.095 * Math.sin(t * 1.6 + i)) + ')')
  }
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
function closeUp() {
  // Bring the opening order back into view around the last invitation.
  const k = out(55.87, 57.22)
  for (const [i, [name, x, y, angle]] of [
    ['flat-white', 57, 121, -13],
    ['croissant', 652, 57, 15],
    ['matcha', 21, 1222, 14],
    ['cappuccino', 633, 1172, -12]
  ].entries()) {
    layer(
      x + (x < 360 ? -1 : 1) * 180 * (1 - k),
      y + (y < 640 ? -1 : 1) * (168 * (1 - k) - 13 * Math.sin(t + i)),
      1 + 0.08 * ease(56, 60),
      angle + (1 - k) * 22,
      k * 0.87,
      () => {
        shade(-183, -138, 366, 276, 24, 0.54)
        rect(-183, -138, 366, 276, 24, paper)
        rect(-177, -132, 354, 264, 19)
        ctx.clip()
        photo(UI[name], -177, -132, 354, 264)
      }
    )
  }
}
function brand(start, closing = false) {
  if (closing) closeUp()

  const a = closing ? 0 : ease(8.92, 9.95)
  layer(360, 640 - 430 * a, 1 - 0.34 * a, 0, 1 - a, () => {
    ctx.translate(-360, -640)
    icon(360, 470 + Math.sin(t * 2) * 4, 166, start)
    phrase('Merchant Tools', 650, 82, start + 0.24)
    phrase(closing ? 'Open the demo café.' : 'Your mobile till.', 749, 72, start + 0.67, true)
  })
}
function print(img, x, y, deg, at, which) {
  const k = pop(at, at + 0.72)
  const leave = ease(4.09 + which * 0.09, 5.83)
  layer(
    mix(x, 360, leave),
    mix(y, 523, leave) + 130 * (1 - k),
    (0.73 + 0.27 * k) * (1 - 0.68 * leave),
    (deg + 1.6 * Math.sin(t * 1.7 + which)) * (1 - leave) + 20 * (k - 1),
    out(at, at + 0.35) * (1 - ease(5.43, 5.96)),
    () => {
      shade(-201, -149, 402, 298, 28, 0.62)
      rect(-201, -149, 402, 298, 28, paper)
      rect(-192, -140, 384, 280, 20)
      ctx.clip()
      photo(UI[img], -192, -140, 384, 280, 1.02 + 0.06 * ease(at, 4.2))
    }
  )
}
function opening() {
  if (t < 6) {
    // Start on the coffee itself. The first shot pulls out into a stack of three prints.
    const u = ease(0.88, 2.1)
    layer(360, 640, 1, 0, 1 - u, () => {
      photo(UI.cappuccino, -360, -640, 720, 1280, 1.1 - 0.067 * ease(0, 1.8) - 0.023 * u)
      ctx.fillStyle = grad(0, -640, 0, 1280, '#080200db', '#0f06002b', '#0000', '#000c')
      ctx.fillRect(-360, -640, 720, 1280)
    })
    print('cappuccino', 293, 395, -10, 1.03, 0)
    print('cappuccino', 440, 570, 9, 1.35, 1)
    print('flat-white', 322, 767, -5, 2.03, 2)
    layer(0, -30 * ease(3.35, 3.8), 1, 0, 1 - ease(3.35, 3.8), () => {
      phrase('Two cappuccinos.', 158, 59, 0.15)
      phrase('One flat white.', 1037, 80, 2.06, true)
    })
    layer(0, 0, 1, 0, 1 - ease(5.36, 5.93), () => phrase('Sound familiar?', 1040, 84, 3.92, true))
  }
  if (t >= 5.74) brand(5.74)
}
function order() {
  const enter = out(9.23, 10.36),
    back = ease(13.02, 13.86)
  const w = mix(578, 393, back)
  const name = t < 10.89 ? 'zero' : t < 11.51 ? 'one' : t < 13.03 ? 'two' : 'catalogue'
  device(name, w, 770 + 1180 * (1 - enter) - 50 * back, {
    angle: -6 * (1 - enter) + 1.55 * Math.cos((t - 10) * 1.3) * (1 - back),
    shine: ramp(9.3, 10.7),
    draw: (w, h) => {
      tap(0.274 * w, 0.449 * h, 10.83)
      tap(0.274 * w, 0.449 * h, 11.45)
      tap(0.747 * w, 0.449 * h, 12.97)
      tap(0.54 * w, 0.839 * h, 13.91)
    }
  })
}
function basket() {
  const k = out(13.86, 14.37),
    zoom = ease(15.15, 16.58)
  const w = 387 + 216 * zoom
  device('basket', w, 737 - 239 * zoom, {
    x: 360 + 340 * (1 - k),
    opacity: k,
    draw: (w, h) => {
      focus(w, h, 0.03, 0.881, 0.94, 0.068, 15.31, 16.99)
      tap(w * 0.64, h * 0.915, 16.65)
    }
  })
  layer(0, 0, 1, 0, 1 - ease(15.51, 16.05), () => title('Three drinks.', '€10.80', 14, 105))
}
function checkout() {
  const k = out(16.67, 17.34),
    zoom = ease(18.14, 19.5)
  device('checkout', 404 + 204 * zoom, 747 + 115 * (1 - k) + 85 * zoom, {
    opacity: k,
    angle: 2.1 * (1 - k),
    draw: (w, h) => {
      focus(w, h, 0.052, 0.538, 0.897, 0.075, 18.48, 20)
      tap(w * 0.51, h * 0.575, 19.52)
    }
  })
  layer(0, 0, 1, 0, 1 - ease(18.28, 18.75), () => title('Part cash,', 'part BSV?', 16.97, 102))
}
function split() {
  const z = ease(20.3, 21.64),
    pan = ease(23.1, 24.86),
    leave = ease(26.79, 27.62)
  const w = 391 + 194 * z - 146 * leave
  device('split', w, 735 + 184 * z - 705 * pan + 510 * leave, {
    draw: (w, h) => {
      if (t < 22.63) {
        rect(0.09 * w, 0.43 * h, 0.32 * w, 0.05 * h, 5, '#e8e7e4')
        const amount = t < 21.72 ? '' : t < 22.15 ? '2' : t < 22.49 ? '2.8' : '2.80'
        word(amount, 0.106 * w, 0.454 * h, w * 0.044, '#242426', 'Ink', 'left')
        rect(0.106 * w + ctx.measureText(amount).width + 2, 0.439 * h, 2, 0.03 * h, 1, '#975800')
      }
      focus(w, h, 0.055, 0.388, 0.89, 0.108, 20.36, 23.96)
      focus(w, h, 0.03, 0.801, 0.94, 0.157, 24.48, 27.72)
      tap(0.56 * w, 0.92 * h, 27.45)
    }
  })
  layer(0, 0, 1, 0, 1 - ease(22.69, 23.34), () => title('Enter the cash.', '€2.80', 20, 105))
  layer(0, 0, 1, 0, 1 - ease(26.51, 26.83), () => {
    phrase('The rest in BSV', 974, 54, 24.65)
    phrase('€8.00', 1081, 105, 24.88, true)
  })
}
function paid() {
  const rise = out(27.46, 28.19)
  layer(0, 0, 1, 0, 1 - ease(29.58, 29.88), () => {
    device('request', 430 + 65 * rise, 815, {
      x: 360 + 200 * (1 - rise),
      draw: (w, h) => tap(w * 0.51, h * 0.544, 29.57)
    })
    phrase('Practice payment', 115, 48, 27.79)
  })
  if (t < 29.58) return
  const p = pop(29.67, 30.23),
    zoom = ease(30.42, 31.8)
  glow(360, 544, 640, '#00875272')
  device('receipt', 557 - 143 * zoom, 890 - 146 * zoom + 90 * (1 - p), {
    opacity: out(29.58, 29.88),
    draw: (w, h) => {
      tap(w * 0.721, h * 0.555, 31.98)
    }
  })
  phrase('One receipt.', 122, 68, 29.83)
}
function loyalty() {
  const z = ease(33.05, 34.4),
    w = 441 + 187 * z
  device(t < 34.56 ? 'card' : 'rewards', w, 807 + 224 * z, {
    draw: (w, h) => {
      tap(0.49 * w, h * 0.662, 33.55)
      if (t >= 33.7 && t < 34.56) {
        // Introduce each checked stamp in turn before revealing the updated balance.
        const img = UI.rewards
        ctx.drawImage(
          img,
          0.086 * img.width,
          0.28 * img.height,
          0.122 * img.width,
          0.058 * img.height,
          0.086 * w,
          0.28 * h,
          0.122 * w,
          0.058 * h
        )
      }
      for (const [x, a] of [
        [0.15, 33.7],
        [0.28, 34.52]
      ]) {
        const k = ramp(a, a + 0.65)
        if (k > 0 && k < 1)
          layer(x * w, h * 0.309, 1, 0, 1 - k, () => {
            circle(0, 0, 35 + k * 52, null, gold, 5)
            for (let i = 0; i < 9; i++) {
              const d = 42 + k * 62
              circle(d * Math.sin((tau * i) / 9), d * Math.cos((tau * i) / 9), 3.7 * (1 - k), paper)
            }
          })
      }
    }
  })
  layer(0, 0, 1, 0, 1 - ease(33.1, 33.75), () => phrase('Reward your regulars.', 129, 55, 32.01))
  if (t > 33.7) phrase('Two stamps.', 178, 85, 33.82, true)
}
function reward() {
  const k = out(35.85, 36.57),
    away = ease(39.35, 40)
  layer(360, 664 + 182 * (1 - k) - 120 * away, 1 - 0.09 * away, -4 + 3 * k + Math.sin(t * 2), 1 - away, () => {
    shade(-290, -258, 580, 511, 36)
    rect(-290, -258, 580, 511, 36, paper)
    ctx.save()
    rect(-278, -246, 556, 362, 27)
    ctx.clip()
    photo(UI.cappuccino, -278, -246, 556, 362, 1 + 0.07 * ease(36, 40))
    ctx.restore()
    for (let i = 0; i < 10; i++) {
      const u = i < 2 ? 1 : pop(36.28 + (i - 2) * 0.215, 36.63 + (i - 2) * 0.215)
      const x = -224 + i * 49.7
      circle(x, 181, 19, '#ebe1ce')
      layer(x, 181, u, 0, u, () => {
        circle(0, 0, 20, gold)
        ctx.beginPath()
        ctx.moveTo(-9, 0)
        ctx.lineTo(-2, 7)
        ctx.lineTo(10, -7)
        ctx.lineWidth = 4
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        ctx.strokeStyle = night
        ctx.stroke()
      })
    }
  })
  phrase('Collect ten.', 212, 68, 35.98)
  phrase('Free cappuccino.', 1037, 83, 37.58, true)
}
function tablet() {
  const k = out(39.87, 40.5),
    pan = ease(41.47, 43.32)
  device('tablet', 578 + 278 * pan, 742 + 680 * (1 - k) + 163 * pan, {
    tablet: true,
    x: 360 - 108 * pan,
    angle: -3 * (1 - pan),
    shine: ramp(40.1, 41.55),
    draw: (w, h) => {
      focus(w, h, 0.556, 0.08, 0.428, 0.341, 42.15, 43.97)
    }
  })
  layer(0, 0, 1, 0, 1 - ease(41.21, 41.74), () => phrase('Room for both.', 161, 70, 40.04, true))
}
function office() {
  const slide = ease(45.29, 45.94)
  device('inventory', 498, 765, {
    x: 360 - 795 * slide,
    angle: -5 * slide,
    draw: (w, h) => {
      focus(w, h, 0.033, 0.432, 0.935, 0.204, 44.22, 45.51)
    }
  })
  device('report', 468 + 45 * ease(46, 47.87), 821, {
    x: 360 + 785 * (1 - slide),
    angle: 5 * (1 - slide),
    draw: (w, h) => {
      focus(w, h, 0.034, 0.375, 0.935, 0.365, 46.24, 47.84)
    }
  })
  layer(0, 0, 1, 0, 1 - slide, () => phrase('Check stock.', 105, 61, 44))
  phrase('Count the cash.', 144, 67, 45.81, true)
}
function demo() {
  if (t < 51.11) {
    const u = out(47.85, 48.69),
      k = ease(49.66, 51.09)
    device('setup', 397 + 192 * k, 746 + 200 * (1 - u) - 198 * k, {
      opacity: u,
      angle: 4 * (1 - u),
      draw: (w, h) => {
        focus(w, h, 0.076, 0.521, 0.849, 0.09, 49.97, 51.18)
        tap(w * 0.473, h * 0.565, 50.95)
      }
    })
    layer(0, 0, 1, 0, 1 - ease(49.48, 49.88), () => title('Want a', 'practice run?', 48, 118))
  } else if (t < 52.83) {
    device('zero', 454, 777, { shine: ramp(51.12, 51.96), draw: (w, h) => tap(0.233 * w, 0.18 * h, 52.65) })
    phrase('Try the demo café.', 156, 71, 51.07, true)
  } else {
    const finish = ease(55.42, 56.15),
      p = ease(53.42, 54.7)
    device(t < 55 ? 'tasks' : 'setup-shop', 427 + 88 * p, 742 - 127 * p + 1120 * finish, {
      draw: (w, h) => {
        if (t < 55) {
          focus(w, h, 0.06, 0.747, 0.882, 0.084, 54.03, 55.16)
          tap(0.543 * w, 0.785 * h, 54.87)
        }
      }
    })
    layer(0, 0, 1, 0, 1 - ease(53.41, 53.79), () => phrase('No real money.', 127, 52, 52.81))
  }
}
function draw(time) {
  t = time
  ground()
  if (t < 10) opening()
  if (t >= 9.23 && t < 14.29) layer(-660 * ease(13.9, 14.29), 0, 1, 0, 1 - ease(13.9, 14.26), order)
  if (t >= 13.86 && t < 17.16) layer(0, 0, 1, 0, 1 - ease(16.73, 17.16), basket)
  if (t >= 16.67 && t < 20) checkout()
  if (t >= 20 && t < 27.96) layer(-570 * ease(27.46, 27.96), 0, 1, 0, 1 - ease(27.46, 27.9), split)
  if (t >= 27.46 && t < 32.07) paid()
  if (t >= 32.07 && t < 35.9) loyalty()
  if (t >= 35.9 && t < 40) reward()
  if (t >= 39.87 && t < 44) tablet()
  if (t >= 44 && t < 48.35) layer(0, 0, 1, 0, 1 - ease(47.85, 48.35), office)
  if (t >= 47.85 && t < 56.15) demo()
  if (t >= 55.87) brand(55.87, true)
}
function cover() {
  // The wide repository panel uses the same camera as the portrait film.
  t = 4.5
  ground()
  icon(360, 127, 100, 0)
  word('Merchant Tools', 360, 254, 72)
  phrase('Three drinks. One receipt.', 344, 59, 0, true)
  device('catalogue', 504, 993, { angle: -4 })
  writeFileSync('docs/images/merchant-tools.jpg', screen.toBuffer('image/jpeg', 93))
  const banner = createCanvas(1440, 810),
    b = banner.getContext('2d')
  for (const [i, name] of ['zero', 'one', 'two', 'catalogue', 'split', 'receipt', 'rewards'].entries()) {
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, 1080, 1920)
    ctx.scale(1.5, 1.5)
    ctx.fillStyle = night
    ctx.fillRect(0, 0, 720, 405)
    glow(572, 24, 390, '#b971278f')
    glow(21, 421, 346, '#bd72254a')
    for (let d of [280, 287, 323]) {
      circle(649, 283, d, null, grad(335, 0, 250, 404, '#ffb82b00', '#ffca7544', '#ffb82b00'), 1)
    }
    icon(72, 63, 46, 0)
    word('Merchant Tools', 108, 64, 23, paper, 'Ink', 'left')
    word('Three drinks.', 47, 157, 49, paper, 'Heavy', 'left')
    word('One receipt.', 46, 215, 62, gold, 'Pen', 'left')
    word('From the first tap to a loyalty reward.', 49, 275, 16, '#e1d6c6', 'Ink', 'left')
    rect(49, 310, 218, 44, 22, gold)
    ctx.beginPath()
    ctx.moveTo(69, 325)
    ctx.lineTo(80, 332)
    ctx.lineTo(69, 339)
    ctx.fillStyle = night
    ctx.fill()
    word('Watch the film', 91, 332, 15, night, 'Heavy', 'left')
    word('1:00', 231, 332, 13, '#694107')
    layer(714, 62, 1, 19, 1, () => {
      shade(-69, -56, 138, 112, 12)
      rect(-69, -56, 138, 112, 12, paper)
      rect(-65, -52, 130, 104, 10)
      ctx.clip()
      photo(UI['flat-white'], -65, -52, 130, 104)
    })
    layer(415, 337, 1, -20, 1, () => {
      shade(-81, -60, 162, 120, 14)
      rect(-81, -60, 162, 120, 14, paper)
      rect(-76, -55, 152, 110, 10)
      ctx.clip()
      photo(UI.cappuccino, -76, -55, 152, 110)
    })
    device(name, 202, 242, { angle: 5, x: 540 })
    ctx.restore()
    b.drawImage(screen, 0, 0, 1080, 607.5, 0, 0, 1440, 810)
    writeFileSync(dir + '/cover-' + i + '.png', banner.toBuffer('image/png'))
  }
}

if (mode === 'cover') cover()
else if (mode === 'movie') {
  const dest = dir + '/picture.mp4'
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
      '30',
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
      '5',
      '-crf',
      '16',
      dest
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  )
  const done = once(encoder, 'exit')
  for (let f = 0; f < 1800; f++) {
    draw(f / 30)
    if (!encoder.stdin.write(screen.data())) await once(encoder.stdin, 'drain')
    if (f % 150 === 0) console.log(f / 30 + 's', new Date().toISOString())
  }
  encoder.stdin.end()
  if ((await done)[0] !== 0) throw Error('Video encoding failed')
} else {
  for (const time of times.length ? times.map(Number) : Array.from({ length: 60 }, (_, i) => i + 0.48)) {
    draw(time)
    writeFileSync(dir + '/' + mode + '-' + time.toFixed(2).padStart(5, '0') + '.jpg', screen.toBuffer('image/jpeg', 96))
  }
}
