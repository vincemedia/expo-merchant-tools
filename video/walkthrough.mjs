// The guide uses the same captures as the portrait film, then adds a cash-only sale.
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const dir = 'qa/results/launch/walkthrough'
mkdirSync(dir, { recursive: true })
for (const [family, file] of [
  ['Body', 'nunito/400Regular/Nunito_400Regular'],
  ['Title', 'nunito/800ExtraBold/Nunito_800ExtraBold'],
  ['Pen', 'caveat/700Bold/Caveat_700Bold']
]) {
  if (!GlobalFonts.registerFromPath('node_modules/@expo-google-fonts/' + file + '.ttf', family)) throw Error(file)
}

const steps = [
  [
    'catalogue',
    'Build an order',
    'Two cappuccinos,',
    'one flat white.',
    'Tap each drink to add it.',
    'Then tap Checkout and review the order.'
  ],
  [
    'checkout',
    'Choose how to pay',
    'Three drinks.',
    '€10.80 in all.',
    'The customer wants to use cash and BSV.',
    'Select BSV, then tap Split with cash.'
  ],
  [
    'split',
    'Split the bill',
    '€2.80 in cash.',
    '€8.00 in BSV.',
    'Enter the cash you received.',
    'Tap Request €8.00 in BSV.'
  ],
  [
    'receipt',
    'Check the receipt',
    'One order,',
    'one receipt.',
    'Tap Finish practice payment.',
    'Check both amounts on the paid receipt.'
  ],
  [
    'rewards',
    'Add points',
    'Two points,',
    'eight to go.',
    'Open Loyalty card and add the points.',
    'Ten points earn a free cappuccino.'
  ],
  [
    'cash',
    'Take a cash sale',
    'Handed €10?',
    'Give back €5.',
    'Start a new €5 sale with the keypad.',
    'Choose Cash, then tap €10 to see change.'
  ],
  [
    'today',
    'Check the drawer',
    '€15.80 taken.',
    '€7.80 in cash.',
    'Confirm the cash sale and open Today.',
    'The other €8 came in as BSV.'
  ]
]
const logo = await loadImage('assets/merchant-tools.png')
const canvas = createCanvas(1440, 810)
const ctx = canvas.getContext('2d')
function box(x, y, w, h, r, fill) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
}
function text(value, x, y, size, color, family = 'Title') {
  ctx.font = size + 'px ' + family
  ctx.fillStyle = color
  ctx.fillText(value, x, y, 740)
}
for (const [i, [name, title, first, second, line1, line2]] of steps.entries()) {
  const shot = await loadImage('docs/images/' + name + '.png')
  const cash = name === 'receipt' || name === 'cash'
  const color = cash ? '#116743' : '#865300'
  box(0, 0, 1440, 810, 0, '#f4f3f0')
  box(780, -81, 972, 972, 486, cash ? '#d8f6e8' : '#fff2d1')
  ctx.save()
  box(87, 66, 61, 61, 16, '#ffb60c')
  ctx.clip()
  ctx.drawImage(logo, 87, 66, 61, 61)
  ctx.restore()
  text('Merchant Tools', 164, 112, 47, '#262628', 'Pen')
  text('0' + (i + 1) + '    ' + title.toUpperCase(), 88, 245, 23, color)
  text(first, 83, 355, 78, '#262628')
  text(second, 83, 449, 78, color)
  text(line1, 88, 538, 32, '#49494e', 'Body')
  text(line2, 88, 583, 32, '#49494e', 'Body')
  steps.forEach((_, j) => box(89 + j * 44, 710, 34, 7, 3.5, j <= i ? color : '#e0dedb'))
  text('Caffeine Corner   /   Demo', 429, 722, 23, '#636368', 'Body')
  box(949, 54, 352, 738, 56, color + '23')
  box(936, 36, 352, 738, 54, '#17181c')
  ctx.save()
  box(946, 46, 332, 718, 43, '#f4f3f0')
  ctx.clip()
  ctx.drawImage(shot, 946, 46, 332, 718)
  ctx.restore()
  writeFileSync(dir + '/s' + i + '.png', canvas.toBuffer('image/png'))
}

// Keep each step on screen for 3.75 seconds, including the final GIF frame.
const exportGuide = (frames, ...args) =>
  execFileSync(
    'ffmpeg',
    ['-v', 'error', '-y', '-framerate', '4/15', '-i', 's%d.png', '-frames:v', String(steps.length * frames), ...args],
    { cwd: dir, stdio: 'inherit' }
  )
exportGuide(
  90,
  '-vf',
  'fps=24,format=yuv420p',
  '-threads',
  '3',
  '-c:v',
  'libx264',
  '-crf',
  '17',
  '-movflags',
  '+faststart',
  '-an',
  'cafe-shift.mp4'
)
exportGuide(
  1,
  '-filter_complex',
  'scale=960:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse=dither=bayer:bayer_scale=4',
  '-loop',
  '0',
  '-final_delay',
  '375',
  'cafe-shift.gif'
)
