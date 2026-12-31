// A silent, landscape companion to the one-minute launch film.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const dir = 'qa/results/launch/setup'
mkdirSync(dir, { recursive: true })
const scenes = [
  [
    0,
    'Hosting',
    'Choose a home',
    'for your shop.',
    ['Use your own server or connect', 'an existing BSV gateway.', 'Check both addresses first.'],
    [
      [0, 'planner', 0.43, 0.796],
      [3.6, 'host']
    ]
  ],
  [
    6,
    'Owner wallet',
    'Connect your',
    'BSV wallet.',
    ['Match the public identity with', 'your gateway. Keep recovery', 'words off the dashboard.'],
    [
      [0, 'connect', 0.23, 0.846],
      [2.65, 'wallet']
    ]
  ],
  [
    12,
    'Business',
    'Set your prices',
    'in local currency.',
    ['Choose your currency and tax', 'settings. Review the details', 'before signing with your wallet.'],
    [
      [0, 'business', 0.5, 0.91],
      [3.35, 'review', 0.28, 0.86]
    ]
  ],
  [
    18,
    'First payment',
    'Pay once.',
    'Check the receipt.',
    ['Approve the cashier. Use a second', 'testnet wallet to pay €1 in BSV.', 'If the reply is late, wait and check.'],
    [
      [0, 'request', 0.5, 0.91],
      [3, 'pending', 0.5, 0.828],
      [5.3, 'receipt', 0.5, 0.872]
    ]
  ],
  [
    26,
    'Sales channel',
    'Keep your',
    'existing register.',
    ['Approve one location. Save its', 'credential on the register server.', 'Test the connection from there.'],
    [
      [0, 'choices', 0.43, 0.56],
      [1.9, 'approve', 0.5, 0.705],
      [4.4, 'register', 0.24, 0.91]
    ]
  ],
  [
    33,
    'Recovery',
    'Rehearse',
    'a restore.',
    ['Restore a backup in isolation.', 'Match the signed balance and', 'test receipt with your records.'],
    [[0, 'recovery', 0.5, 0.924]]
  ],
  [
    39,
    'Opening review',
    'Check the shop',
    'before opening.',
    ['This is testnet. Real sales', 'need a separate deployment', 'and an independent review.'],
    [
      [0, 'opening'],
      [3.1, 'guide']
    ]
  ]
]
const duration = 45,
  fps = 30
const logo = await loadImage('docs/images/merchant-tools-badge.png')
const images = new Map()
for (const scene of scenes)
  for (const [, name] of scene[5]) images.set(name, await loadImage('video/shots/setup/' + name + '.png'))
for (const [family, file] of [
  ['Title', 'nunito/900Black/Nunito_900Black'],
  ['Body', 'nunito/700Bold/Nunito_700Bold'],
  ['Pen', 'caveat/700Bold/Caveat_700Bold']
])
  assert(GlobalFonts.registerFromPath('node_modules/@expo-google-fonts/' + file + '.ttf', family))
const canvas = createCanvas(1920, 1080),
  c = canvas.getContext('2d')
const gold = '#ffbd30',
  paper = '#fffaf1',
  ink = '#201410'
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x))
const enter = x => 1 - (1 - clamp(x)) ** 3
function box(x, y, w, h, r, fill) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
}
function text(str, x, y, size, color = paper, font = 'Title', width = 790) {
  c.font = size + 'px ' + font
  c.fillStyle = color
  c.textBaseline = 'middle'
  c.fillText(str, x, y, width)
}
function sceneFrame(time) {
  const i = scenes.findLastIndex(([at]) => time >= at)
  const [at, step, first, second, body, shots] = scenes[i],
    local = time - at,
    end = scenes[i + 1]?.[0] ?? duration
  const opening = enter(local / 0.42),
    closing = i === 6 ? 0 : ease((time - end + 0.24) / 0.24)
  const bg = c.createRadialGradient(690, 90, 35, 670, 40, 1420)
  bg.addColorStop(0, '#4e3324')
  bg.addColorStop(0.6, '#281b17')
  bg.addColorStop(1, '#150f0e')
  c.fillStyle = bg
  c.fillRect(0, 0, 1920, 1080)
  const center = 1630 + 24 * Math.sin(time * 0.49)
  for (let n = 2; n >= 0; n--) {
    c.beginPath()
    c.arc(center, 580, 687 + n * 36, 0, 2 * Math.PI)
    if (n) {
      c.lineWidth = 2
      c.strokeStyle = '#ffbd304a'
      c.stroke()
    } else {
      const g = c.createLinearGradient(930, 60, 1820, 1060)
      g.addColorStop(0, '#ffdb83')
      g.addColorStop(1, '#f3a00c')
      c.fillStyle = g
      c.fill()
    }
  }
  c.drawImage(logo, 97, 82, 84, 84)
  text('Merchant Tools', 205, 125, 48)
  c.save()
  c.globalAlpha = (i ? opening : 1) * (1 - closing)
  c.translate(0, i ? 34 * (1 - opening) - 16 * closing : 0)
  text('0' + (i + 1) + '   /   ' + step.toUpperCase(), 100, 309, 29, gold, 'Body')
  text(first, 94, 434, 96)
  text(second, 96, 544, 105, gold, 'Pen')
  body.forEach((s, j) => text(s, 101, 686 + j * 57, 41, paper, 'Body'))
  c.restore()
  const j = shots.findLastIndex(([a]) => local >= a)
  const [start, name, tx, ty] = shots[j],
    img = images.get(name)
  const hold = local - start,
    stop = shots[j + 1]?.[0] ?? end - at
  const slide = enter(hold / 0.36),
    leave = i === 6 && j === shots.length - 1 ? 0 : ease((local - stop + 0.19) / 0.19)
  const width = Math.min(name === 'guide' ? 965 : 888, (img.width * 935) / img.height),
    height = (width * img.height) / img.width
  c.save()
  c.translate(1394, 540 + 54 * (1 - slide) - 30 * leave)
  const s = 1 - 0.045 * (1 - slide) + 0.015 * ease(hold / (stop - start))
  c.scale(s, s)
  c.translate(-width / 2, -height / 2)
  c.globalAlpha = (i || j ? slide : 1) * (1 - leave)
  const r = name === 'guide' ? 18 : width * 0.036
  c.shadowColor = '#22080052'
  c.shadowBlur = 38
  c.shadowOffsetY = 24
  box(0, 0, width, height, r, paper)
  c.shadowColor = 'transparent'
  c.clip()
  c.drawImage(img, 0, 0, width, height)
  if (tx) {
    const f = clamp((local - stop + 0.85) / 0.64)
    const a = Math.sin(f * Math.PI)
    c.globalAlpha *= a
    c.beginPath()
    c.arc(tx * width, ty * height, 16 + f * 46, 0, 2 * Math.PI)
    c.strokeStyle = ink
    c.lineWidth = 4
    c.stroke()
    c.beginPath()
    c.arc(tx * width, ty * height, 13, 0, 2 * Math.PI)
    c.fillStyle = paper
    c.fill()
    c.stroke()
  }
  c.restore()
  for (let n = 0; n < scenes.length; n++) {
    const k = clamp((time - scenes[n][0]) / ((scenes[n + 1]?.[0] ?? duration) - scenes[n][0]))
    box(100 + n * 70, 943, 58, 8, 4, '#ffffff33')
    if (k) box(100 + n * 70, 943, k * 58, 8, 4, gold)
  }
  text('SIMULATED SHOP', 648, 947, 23, '#f8dbc1', 'Body')
}
if (process.argv[2] === 'proof') {
  for (const [at, , , , , shots] of scenes)
    for (const [start, name] of shots) {
      sceneFrame(at + start + 1)
      const proof = createCanvas(960, 540)
      proof.getContext('2d').drawImage(canvas, 0, 0, 960, 540)
      writeFileSync(dir + '/proof-' + name + '.jpg', proof.toBuffer('image/jpeg', 93))
    }
} else {
  const target = dir + '/shop-setup.mp4'
  const encoder = spawn(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1920x1080',
      '-r',
      String(fps),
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
      '4',
      '-crf',
      '16',
      '-movflags',
      '+faststart',
      '-metadata',
      'title=Merchant Tools | Set up a test shop',
      '-an',
      target
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  )
  const done = once(encoder, 'exit')
  for (let f = 0; f < duration * fps; f++) {
    sceneFrame(f / fps)
    if (!encoder.stdin.write(canvas.data())) await once(encoder.stdin, 'drain')
  }
  encoder.stdin.end()
  assert.equal((await done)[0], 0)
  const {
    streams: [v]
  } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', target]))
  assert.deepEqual([v.width, v.height, Number(v.nb_frames), Number(v.duration)], [1920, 1080, duration * fps, duration])
  execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-i', target, '-f', 'null', '-'])
  console.log('Verified', target)
}
